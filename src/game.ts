import Phaser from 'phaser';
import {tex,hero,dab} from './art';
import {makeP3} from './p3';
import {makeP4,level} from './p4';
import {makeP5,lotSolids} from './p5';
import {Folk,Npc} from './npc';
import {makeSky} from './sky';
import {buildWorld,zones,spots,glows,W,H,Rect} from './world';
import {Save,storeSave,loadSettings} from './save';
import {axis,input,touchControls} from './input';
import {step,chirp} from './audio';
import {makeFx,pauseMenu} from './fx';
import {animal} from './props';
import {dialog,isOpen,bar,faces} from './ui';
interface Actor{img:Phaser.GameObjects.Image;key:string;x:number;y:number;t:number;range:number;bx:number;name?:string}
export class Game extends Phaser.Scene{
  private s!:Save;private p!:Phaser.GameObjects.Image;private solids:Rect[]=[];
  private night!:Phaser.GameObjects.Rectangle;private lamps:Phaser.GameObjects.Image[]=[];
  private actors:Actor[]=[];private gold:Phaser.GameObjects.Image[]=[];private rain!:Phaser.GameObjects.Particles.ParticleEmitter;private cloud!:Phaser.GameObjects.Rectangle;private weather=0;private weatherT=45;private map!:CanvasRenderingContext2D;private dot=0;
  private mist:Phaser.GameObjects.Image[]=[];private dust!:Phaser.GameObjects.Particles.ParticleEmitter;
  private folk!:Folk;private p3!:ReturnType<typeof makeP3>;private p4!:ReturnType<typeof makeP4>;private p5!:ReturnType<typeof makeP5>;private fx?:ReturnType<typeof makeFx>;private sky!:(dt:number,h:number,w:number)=>number;private statics:Phaser.GameObjects.Image[]=[];private cullT=0;
  private work=0;private dir=0;private t=0;private saveT=0;private birdT=3;private tired=false;private foot=0;private toastT=0;
  private cfg=loadSettings();private hud!:HTMLElement;private toast!:HTMLElement;
  constructor(){super('game')}
  create(data:Save){
    this.s=data;this.dir=this.t=this.saveT=this.toastT=0;this.tired=false;this.lamps=[];this.fx=undefined;this.cfg=loadSettings();
    this.solids=[...buildWorld(this),...lotSolids(data)];
    for(let d=0;d<4;d++)for(let f=0;f<5;f++)tex(this,`p${d}${f}`,96,126,c=>hero(c,d,f,this.s.shirt,this.s.pants));
    this.statics=this.children.list.filter(o=>o instanceof Phaser.GameObjects.Image) as Phaser.GameObjects.Image[];
    if(this.blocked(this.s.x,this.s.y)){search:for(let r=20;r<900;r+=20)for(let a=0;a<6.3;a+=.4){const x=this.s.x+Math.cos(a)*r,y=this.s.y+Math.sin(a)*r;if(!this.blocked(x,y)){this.s.x=x;this.s.y=y;break search}}}
    this.spawn();
    this.p=this.add.image(this.s.x,this.s.y,'p00').setOrigin(.5,.91);
    tex(this,'glow',160,160,c=>{const g=c.createRadialGradient(80,80,4,80,80,80);g.addColorStop(0,'#ffd27acc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,160,160)});
    for(const[x,y]of glows)
      this.lamps.push(this.add.image(x,y,'glow').setDepth(5001).setBlendMode(Phaser.BlendModes.ADD));
    tex(this,'leaf',8,6,c=>dab(c,4,3,4,2.5,'#c9b350'));
    if(this.cfg.particles&&!this.cfg.eco){
      this.add.particles(0,0,'leaf',{x:{min:0,max:W},y:{min:0,max:H},lifespan:6000,speedX:{min:8,max:30},speedY:{min:10,max:25},rotate:{min:0,max:360},alpha:{start:1,end:0},frequency:60}).setDepth(4000);
      this.add.particles(0,0,'leaf',{x:{min:1810,max:2010},y:{min:0,max:H},lifespan:1800,speedY:25,scaleY:.3,alpha:{start:.7,end:0},frequency:90}).setDepth(-5);
    }
    this.sky=makeSky(this,W,H,this.cfg.particles,this.cfg.sound);
    this.dust=this.add.particles(0,0,'puff',{lifespan:450,scale:{start:.18,end:.4},alpha:{start:.6,end:0},speedY:-14,emitting:false}).setDepth(3);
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
    ui.querySelector<HTMLElement>('#menu')!.onclick=()=>{persist();input.x=input.y=0;input.run=false;pauseMenu(this,this.s)};
    this.p3=makeP3(this,this.s,t=>this.say(t),()=>this.p4.board());
    this.p4=makeP4(this,this.s,this.folk,t=>this.say(t));
    this.p5=makeP5(this,this.s,this.folk,t=>this.say(t),()=>this.p3.rest());
    if(!this.s.guide){this.s.guide=1;dialog('Cara bermain','Joystick bergerak, Lari berlari, Aksi (atau E) berinteraksi sesuai tempat.<br>Cangkul, tanam, siram, panen di sawah. Belanja di warung dan toko. Tidur di rumah atau saung.<br>Balai Desa: papan kerja. Jurnal: quest. Relasi: warga. Milik: kendaraan, properti, bangun, bisnis.<br>Menu: jeda, pengaturan, simpan.',[['Mulai',()=>{}]])}
    this.fx=makeFx(this,this.s,this.cfg,this.statics,()=>this.s.p4.main>=4);
    persist();
  }
  private blocked(x:number,y:number){
    const car=this.s.p5.v[this.s.p5.ride]?.k==='mobil'?36:13;
    return x<16||x>W-16||y<30||y>H-8||this.solids.some(r=>x+car>r.x&&x-car<r.x+r.w&&y>r.y&&y-10<r.y+r.h);
  }
  update(_:number,ms:number){
    if(innerHeight>innerWidth){input.x=input.y=0;input.run=false;return}
    const dt=Math.min(ms,50)/1000,a=isOpen()?{x:0,y:0,run:false}:axis(),s=this.s,moving=Math.hypot(a.x,a.y)>.15;
    if(s.stamina<=0)this.tired=true;if(s.stamina>25)this.tired=false;
    const ride=this.p5.speed(),run=!ride&&moving&&a.run&&!this.tired,v=ride||(run?250:140);
    if(moving){
      if(!this.blocked(s.x+a.x*v*dt,s.y))s.x+=a.x*v*dt;
      if(!this.blocked(s.x,s.y+a.y*v*dt))s.y+=a.y*v*dt;
      this.dir=Math.abs(a.x)>Math.abs(a.y)?(a.x<0?1:2):(a.y<0?3:0);
      this.t+=dt*(run?13:8);
    }else this.t=0;
    s.stamina=Phaser.Math.Clamp(s.stamina+(run?-10:moving?1:3)*dt,0,100);
    const f=moving?1+Math.floor(this.t)%4:0;
    if(!ride&&f!==this.foot&&f%2){if(this.cfg.sound)step(s.y>980&&s.y<1860);if(this.cfg.particles)this.dust.emitParticleAt(s.x,s.y-2)}this.foot=f;
    this.p.setTexture(`p${this.dir}${f}`).setPosition(s.x,s.y).setDepth(s.y).setAngle(run?a.x*5:0)
      .setScale(1,moving?1:1+Math.sin(this.time.now/450)*.012);
    if((this.work-=dt)>0&&s.p5.ride<0)this.p.setAngle((this.dir===1?-1:1)*(10+Math.sin(this.time.now/70)*6)).setScale(1,.88);
    this.p5.draw(dt,moving,a.x,this.p,this.dust);this.p5.tick(dt);this.fx!.update(dt);
    if(s.minutes+dt>=1440)s.day++;s.minutes=(s.minutes+dt)%1440;
    const h=s.minutes/60;
    const dark=this.sky(dt,h,this.weather);
    if((this.cullT-=dt)<0){this.cullT=.15;const v=this.cameras.main.worldView;for(const o of this.statics){const w=o.displayWidth,t=o.displayHeight;o.setVisible(o.x+w>v.x&&o.x-w<v.right&&o.y+t>v.y&&o.y-t<v.bottom)}}
    this.lamps.forEach(l=>l.setAlpha(dark*(.85+Math.sin(this.time.now/170+l.x)*.08)));
    if(this.cfg.sound&&(this.birdT-=dt)<0){if(dark<.5)chirp();this.birdT=4+Math.random()*6}
    this.life(dt);
    const who=this.folk.list.find(n=>this.folk.visible(n)&&Math.hypot(n.x-s.x,n.y-s.y)<70);
    const crop=this.gold.find(g=>g.visible&&Math.hypot(g.x-s.x,g.y-s.y)<50);
    if(isOpen())input.act=false;
    this.p4.tick(dt);
    const mine=isOpen()?undefined:this.p4.find(s.x,s.y);
    const own=isOpen()?undefined:this.p5.find(s.x,s.y),useOwn=!!own&&(s.p5.ride>=0||!who&&!mine);
    if(input.act&&useOwn){input.act=false;own!.run()}
    if(input.act&&mine&&(mine.job||!who)){input.act=false;mine.run()}
    if(input.act&&who){input.act=false;this.talk(who)}
    if(input.act&&crop){input.act=false;crop.setVisible(false);s.padi++;this.say(`Padi dipanen (${s.padi}/5).`)}
    this.p3.tick(dt,this.weather===2);
    const job=isOpen()?undefined:this.p3.find(s.x,s.y);
    if(input.act&&job&&!who&&!crop){input.act=false;job.run()}
    const near=spots.find(o=>Math.hypot(o.x-s.x,o.y-s.y)<90);
    if(input.act){input.act=false;
      if(near){if(near.rest){s.stamina=100;if(near.label==='Sumur')s.water=100}this.toast.textContent=near.text;this.toastT=3}}
    if((this.toastT-=dt)<0)this.toast.textContent=useOwn?`${own!.label}: tekan Aksi / E`:mine&&(mine.job||!who)?`${mine.label}: tekan Aksi / E`:who?`${who.name}: tekan Aksi / E`:crop?'Aksi: panen padi':job?`${job.label}: tekan Aksi / E`:near?`${near.label}: tekan Aksi / E`:'';
    const zone=zones.find(([,r])=>s.x>=r.x&&s.x<r.x+r.w&&s.y>=r.y&&s.y<r.y+r.h)?.[0]??'';
    const esc=s.name.replace(/[<&]/g,'');
    const phase=h<5||h>=19?'Malam':h<11?'Pagi':h<15?'Siang':'Sore';
    const html=`<b>${esc}</b>`+bar('HP',s.hp,'#d9534f')+bar('Stamina',s.stamina,'#8fd16a')+bar('Lapar',s.food,'#e0a13c')+bar('Haus',s.water,'#4fa8d8');
    if(this.hud.innerHTML!==html)this.hud.innerHTML=html;
    const icon=`<svg viewBox="0 0 16 16" width="14" height="14"><path fill="${dark<.5?'#ffd23f':'#cfe0ff'}" d="${dark<.5?'M8 4a4 4 0 1 0 .1 0M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3z':'M10 1A7 7 0 1 0 15 11 6 6 0 0 1 10 1z'}"/></svg>`;
    const top=`${icon} <b>Rp${s.money.toLocaleString('id-ID')}</b> · ${String(Math.floor(h)).padStart(2,'0')}.${String(Math.floor(s.minutes%60)).padStart(2,'0')} ${phase}, ${['Cerah','Mendung','Hujan'][this.weather]}<br><small>${zone}${this.p4.info()}${s.quest===1?` · Panen Padi ${s.padi}/5`:''}</small>`;
    const bar2=document.querySelector('.top');if(bar2&&bar2.innerHTML!==top)bar2.innerHTML=top;
    if((this.dot-=dt)<0){this.dot=.25;const m=this.map,k=130/700,ox=s.x-350,oy=s.y-350;m.fillStyle='#4f7c30';m.fillRect(0,0,130,130);
      m.drawImage(this.textures.get('ground').getSourceImage() as HTMLCanvasElement,-ox*k,-oy*k,W*k,H*k);
      m.fillStyle='#b4452f';for(const r of this.solids)if(r.w>110&&r.h>60&&r.h<200&&r.w<=310)m.fillRect((r.x-ox)*k,(r.y-oy-30)*k,r.w*k,(r.h+30)*k);
      m.fillStyle='#ffd34d';m.strokeStyle='#ffe9bd88';for(const[,r]of zones)m.strokeRect((r.x-ox)*k,(r.y-oy)*k,r.w*k,r.h*k);
      m.fillStyle='#ffd34d';for(const n of this.folk.list)if(this.folk.visible(n))m.fillRect((n.x-ox)*k-2,(n.y-oy)*k-2,4,4);
      this.p5.mini(m,ox,oy,k);const g=this.p4.point();if(g){m.fillStyle='#ff3b30';m.beginPath();m.arc(Phaser.Math.Clamp((g[0]-ox)*k,6,124),Phaser.Math.Clamp((g[1]-oy)*k,6,124),6,0,7);m.fill()}
      m.fillStyle='#fff';m.beginPath();m.arc(65,65,4,0,7);m.fill()}
    if((this.saveT+=dt)>4){this.saveT=0;storeSave(s)}
  }
  private say(t:string){if(this.fx?.event(t))this.work=.7;this.toast.textContent=t;this.toastT=3}
  private spawn(){
    this.actors=[];this.gold=[];
    const add=(key:string,x:number,y:number,range:number,name?:string)=>this.actors.push({img:this.add.image(x,y,key+(name?'00':'')).setOrigin(.5,.9),key,x,y,bx:x,t:0,range,name});
    this.folk=new Folk(this);
    const beasts:[string,number,number][]=[['ayam',330,640],['ayam',700,470],['bebek',1760,1120],['bebek',1730,1160],['sapi',1520,2180],['sapi',1660,2270],['kambing',1700,2180],['anjing',1000,620],['kucing',1240,480]];
    for(const[k,x,y]of beasts){if(!this.textures.exists(k)){tex(this,k,96,80,c=>animal(c,k));tex(this,k+'2',96,80,c=>animal(c,k,1))}add(k,x,y,40);this.actors[this.actors.length-1].img.setScale(1.35)}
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
      else n.img.setTexture(n.key+(Math.floor(n.t*10)%2?'2':'')).setFlipX(!right).setAngle(Math.sin(n.t*1.7)>.6?(right?14:-14):0);
    }
    s.food=Math.max(0,s.food-dt*.12);s.water=Math.max(0,s.water-dt*.18);
    if(!s.food||!s.water)s.hp=Math.max(10,s.hp-dt);else s.hp=Math.min(100,s.hp+dt*.5);
    if((this.weatherT-=dt)<0){this.weatherT=60+Math.random()*60;this.weather=Math.floor(Math.random()*3)}
    this.folk.update(dt,s.minutes/60,this.weather===2,s.x,s.y,this.cameras.main.worldView);
  }
  private talk(n:Npc){
    const s=this.s,name=n.name;faces[name]??=this.folk.face(n);
    if(s.talked[name]!==s.day){s.talked[name]=s.day;s.rel[name]=Math.min(100,(s.rel[name]??0)+5)}
    dialog(name,`${s.rel[name]<=5?'Halo, selamat datang di Desa Sukamaju! ':''}${s.rel[name]>=70?'Sahabatku! ':s.rel[name]>=30?'Eh, kamu lagi. ':''}${n.line}<br><small>${level(s.rel[name])} · ${s.rel[name]}/100</small>`,[
      ['Belanja',()=>{const id=({'Bu Sri':'warung','Bu Dewi':'warung','Bu Aminah':'pasar','Bu Endang':'pasar','Mpok Lela':'pasar','Koh Ahong':'tani','Mas Eko':'bengkel','Pak Slamet':'bengkel','Pak Anwar (Nelayan)':'ikan','Bang Rudi':'ikan'} as Record<string,string>)[name];
        if(id)this.p3.shop(id);else this.say('Saya tidak berjualan. Coba ke warung atau pasar.')}],
      ['Misi',()=>{if(!name.startsWith('Pak Darto'))return this.say('Coba tanya Pak Darto di sawah.');
        if(s.quest===0){s.quest=1;this.gold.forEach(g=>g.setVisible(true));this.say('Panen 5 padi kuning di dekat sini.')}
        else if(s.quest===1&&s.padi>=5){s.quest=2;s.padi=0;s.money+=25000;s.earned+=25000;this.say('Misi selesai! +Rp25.000')}
        else this.say(s.quest===2?'Terima kasih, panen sudah beres.':'Padinya belum lima.')}],
      ['Tanya Info',()=>this.say('Sumur di permukiman, warung di timur, lapangan di selatan.')],
      ...this.p4.talk(n),['Batal',()=>{}]]);
  }
  private bag(){if(!isOpen())this.p3.bag()}
}
