import Phaser from 'phaser';
import {tex,hero,heroSit,dab,WALK,BLINK,WORK} from './art';
import {makeP3} from './p3';
import {makeP4,level} from './p4';
import {makeP5,lotSolids} from './p5';
import {makeU2,weatherFor} from './u2';
import {Folk,Npc,idleFrame} from './npc';
import {makeHidup,closed,drawWell} from './hidup';
import {makeSky} from './sky';
import {buildWorld,zones,spots,glows,clearZones,W,H,Rect} from './world';
import {Save,storeSave,loadSettings,storeSettings} from './save';
import {axis,input,touchControls} from './input';
import {step,chirp,crow} from './audio';
import {makeFx,pauseMenu} from './fx';
import {animal} from './props';
import {dialog,isOpen,bar,faces} from './ui';
import {Nav} from './nav';
import {DPR} from './hd';
import {makeU4,repName} from './u4';
import {makeU3} from './u3';
import {res} from './perf';
import {doors,Door,doorOf,npcHouses} from './places';
import * as M from './misi';
import * as Wg from './warga';
import {nodes} from './nodes';
import {makeRooms,Room,Act,stand,RX,RY,RW,RH} from './interior';
import {ambient} from './ambient';
import {makeHorizon,SKY} from './horizon';
import {makeWater} from './water';
import {debugView} from './debug';
import {makeD4,Foot} from './d4';
import {makeP9} from './p9';
import {makeUsaha,CABANG,TOWER} from './usaha';
import {makeUsaha2,KOS,KOLAM,PABRIK} from './usaha2';
import {makeUsaha3,PMC} from './usaha3';
import {makeUsaha4,USAHA4_SOLIDS} from './usaha4';
import {makeUsaha5,USAHA5_SOLIDS} from './usaha5';
import {makeKtp} from './ktp';
import {makeTutorial} from './tutorial';
import {makeDesa3} from './desa3';
import {desa3Solids} from './perluasan';
import {makeKaryawan} from './karyawan';
import {makePekerja} from './pekerja';
import {makeKota,KOTA,BUS_DESA,BUS_KOTA} from './kota';
import {makeDesa2,DESA2_SOLIDS} from './desa2';
import {makeMabar} from './mabar';
import {ico} from './icons';
import {lvl} from './p3';
interface Actor{img:Phaser.GameObjects.Image;key:string;x:number;y:number;t:number;range:number;bx:number;name?:string}
export class Game extends Phaser.Scene{
  private s!:Save;private p!:Phaser.GameObjects.Image;private solids:Rect[]=[];
  private night!:Phaser.GameObjects.Rectangle;private lamps:Phaser.GameObjects.Image[]=[];
  private actors:Actor[]=[];private gold:Phaser.GameObjects.Image[]=[];private rain!:Phaser.GameObjects.Particles.ParticleEmitter;private cloud!:Phaser.GameObjects.Rectangle;private weather=0;private weatherT=45;private map!:CanvasRenderingContext2D;private dot=0;
  private mist:Phaser.GameObjects.Image[]=[];private dust!:Phaser.GameObjects.Particles.ParticleEmitter;
  private folk!:Folk;private nav!:Nav;private u2!:ReturnType<typeof makeU2>;private p3!:ReturnType<typeof makeP3>;private p4!:ReturnType<typeof makeP4>;private p5!:ReturnType<typeof makeP5>;private fx?:ReturnType<typeof makeFx>;private sky!:(dt:number,h:number,w:number)=>number;private statics:Phaser.GameObjects.Image[]=[];private cullT=0;private cullables:{o:Phaser.GameObjects.GameObject&{visible:boolean;type:string;x:number;y:number;getBounds?:()=>Phaser.Geom.Rectangle;setVisible:(v:boolean)=>unknown};x:number;y:number;w:number;h:number;px:number;py:number}[]=[];private culled=new Set<unknown>();private emitters:Phaser.GameObjects.Particles.ParticleEmitter[]=[];private markT=0;private waterT=0;private d4T=0;private lampOn=false;
  private rooms!:ReturnType<typeof makeRooms>;private room?:Room;private rp={x:0,y:0};private fit=()=>{};private guests=new Map<Npc,Phaser.GameObjects.Image>();private guestAt=new Map<Npc,{x:number;y:number;tx:number;ty:number;wait:number;t:number;dir:number}>();private amb?:ReturnType<typeof ambient>;private horizon!:ReturnType<typeof makeHorizon>;private water?:ReturnType<typeof makeWater>;private debug?:()=>void;private hidup!:ReturnType<typeof makeHidup>;private usaha!:ReturnType<typeof makeUsaha>;private usaha2!:ReturnType<typeof makeUsaha2>;private usaha3!:ReturnType<typeof makeUsaha3>;private usaha4!:ReturnType<typeof makeUsaha4>;private usaha5!:ReturnType<typeof makeUsaha5>;private ktp!:ReturnType<typeof makeKtp>;private tutorial!:ReturnType<typeof makeTutorial>;private rescue?:{path:[number,number][];warga:Phaser.GameObjects.Image[];label:Phaser.GameObjects.Text};private desa3!:ReturnType<typeof makeDesa3>;private karyawan!:ReturnType<typeof makeKaryawan>;private pekerja!:ReturnType<typeof makePekerja>;private kota!:ReturnType<typeof makeKota>;private desa2!:ReturnType<typeof makeDesa2>;private mabar!:ReturnType<typeof makeMabar>;private d4?:ReturnType<typeof makeD4>;private feet:Foot[]=[];
  private hudKey='';private topKey='';private sitting?:{x:number;y:number};private bangunBtn?:HTMLElement;private miniZoom=1;private sleepDay=0;private sleepGuide=false;private work=0;private dir=0;private t=0;private saveT=0;private birdT=3;private tired=false;private foot=0;private toastT=0;
  private hudText='';private topText='';private cfg=loadSettings();private hud!:HTMLElement;private toast!:HTMLElement;
  constructor(){super('game')}
  create(data:Save){
    this.s=data;this.sitting=undefined;this.dir=this.t=this.saveT=this.toastT=0;this.tired=false;this.lamps=[];this.fx=undefined;this.room=undefined;this.guests.clear();this.guestAt.clear();this.cfg=loadSettings();
    this.solids=[...buildWorld(this),...DESA2_SOLIDS,...desa3Solids(data),...lotSolids(data)]; // semua bangunan desa bertabrakan penuh
    // bangunan usaha punya tabrakan; pohon di dalam lahan milik dibersihkan
    const u=data.usaha;
    CABANG.forEach((c,i)=>{if(u.cabang>i)this.solids.push({x:c.x-104,y:c.y-128,w:208,h:122})});
    if(u.tower)this.solids.push({x:TOWER.x-44,y:TOWER.y-64,w:88,h:58});
    if(u.kos)this.solids.push({x:KOS.x-128,y:KOS.y-222,w:256,h:216});
    if(u.kolam)this.solids.push({x:KOLAM.x-95,y:KOLAM.y-48,w:190,h:96});
    if(u.pabrik)this.solids.push({x:PABRIK.x-132,y:PABRIK.y-196,w:264,h:190});
    if(u.pmc)this.solids.push({x:PMC.x-118,y:PMC.y-150,w:236,h:144});
    if(u.pmcSaung)this.solids.push({x:2730-88,y:1900-104,w:176,h:98},{x:3270-88,y:1900-104,w:176,h:98});
    if(u.pmcKopi)this.solids.push({x:2850-72,y:1960-96,w:144,h:90});
    if(u.pmcToilet)this.solids.push({x:3160-48,y:1960-92,w:96,h:86});
    this.solids.push(...USAHA4_SOLIDS(u)); // bengkel las/salon/laundry bertabrakan persis visual
    this.solids.push(...USAHA5_SOLIDS(u)); // 11 usaha baru (termasuk Depot Air Isi Ulang di ruko) + Toko Serba Ada bertabrakan persis visual
    // tabrakan pohon kecil di zona lahan/usaha ikut dibersihkan
    this.solids=this.solids.filter(o=>!(o.w<=34&&o.h<=24&&clearZones.some(r=>o.x+o.w/2>r.x&&o.x+o.w/2<r.x+r.w&&o.y+o.h/2>r.y&&o.y+o.h/2<r.y+r.h)))
    this.rooms=makeRooms(this);
    // 1.30: frame pemain malas (48 frame tidak dilukis di awal); tampilan berubah = hapus semua
    for(let d=0;d<4;d++)for(let f=0;f<=WORK+1;f++)if(this.textures.exists(`p${d}${f}`))this.textures.remove(`p${d}${f}`);
    this.pTex(0,0);this.pTex(1,0);this.pTex(2,0);
    for(const f of[0,1])tex(this,`psit${f}`,96,126,c=>heroSit(c,this.s.shirt,this.s.pants,this.s.hair,f===1),DPR);
    this.statics=this.children.list.filter(o=>o instanceof Phaser.GameObjects.Image) as Phaser.GameObjects.Image[];
    // pohon/semak yang tajuknya menimpa lahan/usaha pemain disembunyikan, walau batangnya di luar zona
    for(const o of this.statics)if(/^(tree|bush|palm|bamboo|pisang)$/.test(o.texture.key)){
      const l=o.x-o.displayWidth*o.originX,t=o.y-o.displayHeight*o.originY;
      if(clearZones.some(r=>l<r.x+r.w&&l+o.displayWidth>r.x&&t<r.y+r.h&&t+o.displayHeight>r.y))o.setAlpha(0)}
    // save lama: pemain atau kendaraan yang kini tertimpa bangunan baru dipindah ke titik bebas terdekat
    for(const o of[this.s,...this.s.p5.v])this.unstick(o);
    this.spawn();
    // papan nama pemilik di tiap rumah warga: jelas siapa tinggal di mana, NPC pulang ke rumah ini malam/hujan
    npcHouses.forEach(([x,y],i)=>{const penghuni=this.folk.list.filter(n=>n.home===`warga${i}`).map(n=>n.name.replace(/\s*\(.*\)/,''));
      this.add.text(x,y+16,'Rumah '+penghuni.join(', '),{fontFamily:'Verdana',fontSize:'14px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:7,y:4},align:'center',wordWrap:{width:300}}).setOrigin(.5,0).setDepth(y+40)});
    this.p=this.add.image(this.s.x,this.s.y,'p00').setOrigin(.5,.91).setScale(1/DPR);
    tex(this,'glow',160,160,c=>{const g=c.createRadialGradient(80,80,4,80,80,80);g.addColorStop(0,'#ffd27acc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,160,160)});
    for(const[x,y]of glows)
      this.lamps.push(this.add.image(x,y,'glow').setDepth(5001).setBlendMode(Phaser.BlendModes.ADD));
    tex(this,'leaf',8,6,c=>dab(c,4,3,4,2.5,'#c9b350'));
    if(this.cfg.particles&&!this.cfg.eco){
      this.emitters.push(this.add.particles(0,0,'leaf',{x:{min:0,max:W},y:{min:0,max:H},lifespan:5000,speedX:{min:8,max:30},speedY:{min:10,max:25},rotate:{min:0,max:360},alpha:{start:1,end:0},frequency:200}).setDepth(4000));
      this.emitters.push(this.add.particles(0,0,'leaf',{x:{min:1810,max:2010},y:{min:0,max:H},lifespan:1800,speedY:25,scaleY:.3,alpha:{start:.7,end:0},frequency:240}).setDepth(-5));
    }
    this.sky=makeSky(this,W,H,this.cfg.particles,this.cfg.sound);
    this.dust=this.add.particles(0,0,'puff',{lifespan:450,scale:{start:.18,end:.4},alpha:{start:.6,end:0},speedY:-14,emitting:false}).setDepth(3);
    this.weather=0;this.weatherT=45;
    const cam=this.cameras.main;cam.setBounds(0,-SKY,W,H+SKY).startFollow(this.p,false,.12,.12);
    const fit=()=>{cam.setZoom(Phaser.Math.Clamp(this.scale.height/res/400,.75,1.9)*this.cfg.zoom*res);
      if(this.s.usaha.kota&&!this.room)return void cam.setBounds(KOTA.x,KOTA.y,KOTA.w,KOTA.h);
      if(!this.room)return void cam.setBounds(0,-SKY,W,H+SKY);
      const vw=Math.max(RW,this.scale.width/cam.zoom),vh=Math.max(RH,this.scale.height/cam.zoom);cam.setBounds(RX+(RW-vw)/2,RY+(RH-vh)/2,vw,vh)};this.fit=fit;
    fit();this.scale.on('resize',fit);
    const ui=document.getElementById('ui')!;
    ui.innerHTML='<canvas class="face" width="60" height="60"></canvas><span id="lv"></span><div class="hud"></div><div id="questcard"></div><div class="top"></div><div class="toast"></div><canvas class="mini" width="130" height="130"></canvas><button class="btn mz" id="mzin" aria-label="Perbesar minimap">+</button><button class="btn mz" id="mzout" aria-label="Perkecil minimap">−</button><div id="rgrid"><button class="btn" id="bag">Tas</button><button class="btn" id="menu">Menu</button><button class="btn" id="mabar">Mabar</button></div>';
    this.hud=ui.querySelector('.hud')!;ui.querySelector<HTMLCanvasElement>('.face')!.getContext('2d')!.drawImage(this.textures.get('p00').getSourceImage() as HTMLCanvasElement,18*DPR,0,60*DPR,60*DPR,0,0,60,60);this.toast=ui.querySelector('.toast')!;
    touchControls(ui);input.act=false;
    const bangun=document.createElement('button');bangun.className='btn';bangun.id='bangun';bangun.textContent='Bangun';bangun.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:64px;width:auto;margin:0;padding:12px 34px;display:none;background:#8a5a30;z-index:6';bangun.onclick=()=>this.stand();ui.append(bangun);this.bangunBtn=bangun;
    this.map=ui.querySelector<HTMLCanvasElement>('.mini')!.getContext('2d')!;
    this.miniZoom=[0,1,2,3].includes(this.cfg.mini??1)?this.cfg.mini??1:1;this.sleepDay=0;this.sleepGuide=false;
    const mz=(d:number)=>{this.miniZoom=Math.max(0,Math.min(3,this.miniZoom+d));this.cfg.mini=this.miniZoom;storeSettings(this.cfg);this.dot=0};
    ui.querySelector<HTMLElement>('#mzin')!.onclick=()=>mz(-1);
    ui.querySelector<HTMLElement>('#mzout')!.onclick=()=>mz(1);
    ui.querySelector<HTMLElement>('#bag')!.onclick=()=>this.bag();
    const persist=()=>storeSave(this.s);
    const hide=()=>persist();
    addEventListener('pagehide',hide);document.addEventListener('visibilitychange',hide);
    this.events.once('shutdown',()=>{removeEventListener('pagehide',hide);document.removeEventListener('visibilitychange',hide);this.scale.off('resize',fit)});
    ui.querySelector<HTMLElement>('#menu')!.onclick=()=>{persist();input.x=input.y=0;input.run=false;pauseMenu(this,this.s)};
    this.p3=makeP3(this,this.s,t=>this.say(t),()=>this.p4.board(),(x,y)=>this.startSit(x,y));
    this.p4=makeP4(this,this.s,this.folk,t=>this.say(t));
    this.p5=makeP5(this,this.s,this.folk,t=>this.say(t),()=>this.p3.rest(),()=>this.p3.recipes(),(x,y)=>this.p3.sit(x,y));
    this.u2=makeU2(this,this.s,this.folk,t=>this.say(t));
    makeP9(this,this.s,this.folk,t=>this.say(t),()=>{const o=this.room?this.rp:this.s;return{room:this.room?this.roomId:'',x:o.x,y:o.y}},()=>{if(this.room)this.room=this.rooms.build(this.roomId as Door['room'],this.s.p9)});
    this.hidup=makeHidup(this,this.s,this.folk,t=>this.say(t),this.p,this.lamps,()=>{if(this.cfg.sound)crow()});
    this.karyawan=makeKaryawan(this,this.s,t=>this.say(t),()=>({x:this.p.x,y:this.p.y,room:!!this.room}),this.nav);
    this.pekerja=makePekerja(this,this.s,t=>this.say(t),this.nav,()=>({x:this.p.x,y:this.p.y,room:!!this.room}));
    this.ktp=makeKtp(this,this.s,t=>this.say(t),this.folk,this.nav,()=>({x:this.p.x,y:this.p.y}));
    this.tutorial=makeTutorial(this.s,t=>this.say(t));
    this.usaha2=makeUsaha2(this,this.s,t=>this.say(t));this.usaha3=makeUsaha3(this,this.s,t=>this.say(t));this.usaha4=makeUsaha4(this,this.s,t=>this.say(t));this.desa3=makeDesa3(this,this.s,t=>this.say(t));this.usaha5=makeUsaha5(this,this.s,t=>this.say(t),this.nav);
    this.usaha=makeUsaha(this,this.s,t=>this.say(t),[['Kos, kolam & pabrik',()=>this.usaha2.panel()],['Usaha pemancingan',()=>this.usaha3.panel()],['Las, salon & laundry',()=>this.usaha4.panel()],['Perumahan, ruko, sumur bor & listrik',()=>this.desa3.panel()],['Usaha baru & Toko Serba Ada',()=>this.usaha5.panel()],['KTP, KK & keluarga warga',()=>this.ktp.panel()]]);
    this.kota=makeKota(this,this.s,t=>this.say(t),keKota=>{const s=this.s;s.usaha.kota=keKota?1:0;
      if(keKota&&!this.kota.built()){this.kota.build();this.collectCullables()}
      if(keKota){s.x=BUS_KOTA.x;s.y=BUS_KOTA.y+40}else{s.x=BUS_DESA.x;s.y=BUS_DESA.y+40}
      this.dir=0;this.p.setPosition(s.x,s.y);this.fit();this.cameras.main.startFollow(this.p,false,1,1).fadeIn(300);
      this.say(keKota?'Sampai di Kota Besar. Mal 2 lantai, bank, kampus, stasiun, dan taman danau menanti.':'Sampai kembali di Desa Sukamaju.');storeSave(s)});
    if(this.s.usaha.kota){this.unstick(this.s);this.p.setPosition(this.s.x,this.s.y)}
    this.desa2=makeDesa2(this,this.s,t=>this.say(t),this.nav);
    this.mabar=makeMabar(this,this.s,t=>this.say(t),
      ()=>this.folk.list.map(n=>({name:n.name,x:Math.round(n.x),y:Math.round(n.y),room:n.room||''})),
      list=>{for(const q of list){const n=this.folk.list.find(v=>v.name===q.name);if(n&&!this.room){n.x=q.x;n.y=q.y}}});
    ui.querySelector<HTMLElement>('#mabar')!.onclick=()=>{input.x=input.y=0;input.run=false;this.mabar.panel()};
    this.events.once('shutdown',()=>this.mabar.disconnect(false));
    makeU3(this,this.s,t=>this.say(t));
    makeU4(this,this.s,t=>this.say(t));
    if(!this.s.guide&&this.s.day===1&&!this.s.usaha.turMulai){this.s.guide=1;this.tutorial.mulai()}else if(!this.s.guide){this.s.guide=1;dialog('Cara bermain','Joystick bergerak, Lari berlari, Aksi (atau E) berinteraksi sesuai tempat.<br>Cangkul, tanam, siram, panen di sawah. Belanja di warung dan toko. Tidur di rumah. Saung untuk duduk istirahat dan neduh hujan.<br>Balai Desa: papan kerja. Jurnal: quest. Relasi: warga. Milik: kendaraan, properti, bangun, bisnis.<br>Menu: jeda, pengaturan, simpan.',[['Mulai',()=>{}]])}
    this.fx=makeFx(this,this.s,this.cfg,this.statics,()=>this.s.p4.main>=4);
    const rich=!this.cfg.eco;
    this.horizon=makeHorizon(this,W,this.cfg.eco);this.water=rich?makeWater(this):undefined;
    this.amb=this.cfg.particles&&rich?ambient(this,W,H,this.statics.filter((o,i)=>o.texture.key==='tree'&&o.alpha>0&&i%2===0).map(o=>[o.x,o.y])):undefined;
    this.debug=debugView(this,this.solids,this.folk);
    this.d4=rich?makeD4(this,this.statics,this.cfg.quality===1):undefined;
    if(location.search.includes('debug'))(window as unknown as {kl:Game}).kl=this;
    {const rg=ui.querySelector('#rgrid')!;for(const id of['hidup','menu','evb','desa','mabar','petb','ctx','bag','horn','act','run']){const b=document.getElementById(id);if(b)rg.append(b)}
     const open=sessionStorage.getItem('kl.open');sessionStorage.removeItem('kl.open');
     if(open)setTimeout(()=>{if(open==='mabar')ui.querySelector<HTMLElement>('#mabar')?.click();
       else if(open==='prestasi'){ui.querySelector<HTMLElement>('#menu')?.click();setTimeout(()=>Array.from(document.querySelectorAll<HTMLElement>('#dlg .btn')).find(b=>b.textContent==='Statistik')?.click(),350)}
       else if(open==='harian')document.getElementById('evb')?.click();
       else{const t=open==='jurnal'?'Jurnal':'Usaha';Array.from(document.querySelectorAll<HTMLElement>('#p4nav .btn')).find(b=>b.textContent===t)?.click()}},450)}
    ui.insertAdjacentHTML('afterbegin','<div id="grade"></div>');
    this.collectCullables();
    persist();
  }
  private pTex(d:number,f:number){const k=`p${d}${f}`;
    if(!this.textures.exists(k))tex(this,k,96,126,c=>hero(c,d,f,this.s.shirt,this.s.pants,'',this.s.hair),DPR);return k}
  private unstick(o:{x:number;y:number}){
    if(!this.blocked(o.x,o.y))return;
    for(let r=20;r<900;r+=20)for(let a=0;a<6.3;a+=.4){const x=o.x+Math.cos(a)*r,y=o.y+Math.sin(a)*r;if(!this.blocked(x,y)){o.x=x;o.y=y;return}}
  }
  /** 1.29 anti-lag: semua objek dunia statis (gambar/grafis/teks/bentuk) di luar kamera
   *  disembunyikan. Canvas Phaser menggambar semua objek visible walau di luar layar;
   *  Graphics bahkan memutar ulang perintah gambarnya tiap frame. Hanya objek yang
   *  kita sembunyikan yang kita tampilkan lagi, jadi logika game yang menyembunyikan
   *  objek (belum dibangun, sudah dipanen) tidak ditimpa. */
  private collectCullables(){
    this.cullables=[];this.culled.clear();
    for(const o of this.children.list){
      const g=o as Phaser.GameObjects.GameObject&{visible:boolean;depth:number;scrollFactorX:number;x:number;y:number;getBounds?:()=>Phaser.Geom.Rectangle;getData?:(k:string)=>unknown;setVisible:(v:boolean)=>unknown};
      // 1.40 anti-lag: depth dunia = y (sampai 7500 di perumahan selatan) dan
      // lampu glow depth 5001 dulu lolos culling karena batas depth>=4000,
      // jadi ratusan objek jauh digambar tiap frame. Overlay langit bergerak
      // mengikuti kamera (bounds-nya selalu berpotongan) dan parallax
      // scrollFactor!=1 tetap dilewati.
      if(o===this.p||g.scrollFactorX!==1||g.getData?.('nocull'))continue;
      if(!/^(Image|Graphics|Text|Rectangle|Circle|Arc|Triangle|Container|Sprite|TileSprite)$/.test(o.type))continue;
      if((g as {alpha?:number}).alpha===0){g.setVisible(false);continue} // pohon tersembunyi tidak digambar sama sekali
      let b:Phaser.Geom.Rectangle|undefined;
      if(o.type==='Graphics')b=this.graphicsBounds(o as Phaser.GameObjects.Graphics);
      else try{b=g.getBounds!()}catch{continue}
      if(!b||!b.width||!b.height)continue;
      this.cullables.push({o:g,x:b.x-70,y:b.y-70,w:b.width+140,h:b.height+140,px:g.x,py:g.y});
    }
  }
  /** Bounds Graphics dari commandBuffer (getBounds Graphics selalu 0 di Phaser,
   *  jadi 1.29 semua Graphics lolos culling dan diputar ulang tiap frame). */
  private graphicsBounds(g:Phaser.GameObjects.Graphics){
    const buf=(g as unknown as {commandBuffer:number[]}).commandBuffer;
    if(!buf?.length)return undefined;
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const pt=(x:number,y:number)=>{x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)};
    for(let i=0;i<buf.length;i++){const c=buf[i];
      if(c===0){pt(buf[i+1]-buf[i+3],buf[i+2]-buf[i+3]);pt(buf[i+1]+buf[i+3],buf[i+2]+buf[i+3]);i+=7}
      else if(c===3){pt(buf[i+1],buf[i+2]);pt(buf[i+1]+buf[i+3],buf[i+2]+buf[i+4]);i+=4}
      else if(c===4||c===5){pt(buf[i+1],buf[i+2]);i+=2}
      else if(c===6)i+=3;else if(c===7)i+=2;
      else if(c===10||c===11){pt(buf[i+1],buf[i+2]);pt(buf[i+3],buf[i+4]);pt(buf[i+5],buf[i+6]);i+=6}
      else if(c===16||c===17)i+=2;else if(c===18)i+=1;
      else if(c===21)i+=5;else if(c===22)i+=6;
      else if(c===1||c===2||c===8||c===9||c===14||c===15){}
      else return undefined; // perintah tak dikenal: jangan cull, aman
    }
    if(x1<x0)return undefined;
    return new Phaser.Geom.Rectangle(x0+g.x,y0+g.y,x1-x0,y1-y0);
  }
  private cull(){
    // 1.45 anti map gelap: worldView baru diperbarui saat render, jadi bisa
    // tertinggal dari kamera asli (teleport/resize/putar layar) dan ubin tanah
    // di layar ikut disembunyikan. Hitung area dari scroll+zoom kini dan beri
    // margin 320px agar ubin/objek tepi layar tidak pernah kosong.
    const cam=this.cameras.main,vw=cam.width/cam.zoom,vh=cam.height/cam.zoom;
    if(!vw||!vh||!isFinite(vw+vh))return;
    const wx=cam.scrollX+cam.width/2-vw/2,wy=cam.scrollY+cam.height/2-vh/2,wv=cam.worldView;
    const v={x:Math.min(wx,wv.x)-320,y:Math.min(wy,wv.y)-320,
      right:Math.max(wx+vw,wv.right)+320,bottom:Math.max(wy+vh,wv.bottom)+320};
    for(const c of this.cullables){
      // objek bergerak (NPC/mobil/hewan): bounds diperbarui dari posisi kini
      if(c.o.type!=='Graphics'&&(c.o.x!==c.px||c.o.y!==c.py)){c.px=c.o.x;c.py=c.o.y;
        // bounds murah dari ukuran tampil (getBounds mahal); margin 70 menutup rotasi kecil
        const o=c.o as unknown as {displayWidth:number;displayHeight:number;originX:number;originY:number};
        if(o.displayWidth){c.x=c.o.x-o.originX*o.displayWidth-70;c.y=c.o.y-o.originY*o.displayHeight-70;
          c.w=o.displayWidth+140;c.h=o.displayHeight+140}}
      const on=c.x+c.w>v.x&&c.x<v.right&&c.y+c.h>v.y&&c.y<v.bottom;
      if(on){if(this.culled.delete(c.o))c.o.setVisible(true)}
      else if(c.o.visible){this.culled.add(c.o);c.o.setVisible(false)}
    }
  }
  private blocked(x:number,y:number){
    const car=this.s.p5.v[this.s.p5.ride]?.k==='mobil'?36:13;
    if(this.s.usaha.kota)return this.kota?this.kota.blocked(x,y):false;
    return x<16||x>W-16||y<30||y>H-8||this.solids.some(r=>x+car>r.x&&x-car<r.x+r.w&&y>r.y&&y-10<r.y+r.h);
  }
  private roomBlocked(x:number,y:number){return x<RX+22||x>RX+RW-22||y<RY+112||y>RY+RH-12||this.room!.solids.some(r=>x+13>r.x&&x-13<r.x+r.w&&y>r.y&&y-10<r.y+r.h)}
  private enter(d:Door){
    this.room=this.rooms.build(d.room,this.s.p9);this.roomId=d.room;this.rp={x:this.room.x,y:this.room.y};this.dir=3;
    this.p.setPosition(this.rp.x,this.rp.y);this.cameras.main.stopFollow().startFollow(this.p,false,1,1);this.fit();this.cameras.main.fadeIn(220);
    document.getElementById('ui')!.dataset.room=d.room;this.map.canvas.style.display='none';document.querySelectorAll<HTMLElement>('.mz').forEach(e=>e.style.display='none');
  }
  private leave(){
    this.room=undefined;delete document.getElementById('ui')!.dataset.room;this.rooms.clear();this.guests.forEach(g=>g.destroy());this.guests.clear();this.guestAt.clear();this.dir=0;
    this.p.setPosition(this.s.x,this.s.y);this.fit();this.cameras.main.startFollow(this.p,false,.12,.12).fadeIn(220);
    this.map.canvas.style.display='';document.querySelectorAll<HTMLElement>('.mz').forEach(e=>e.style.display='');
  }
  private use(a:Act){
    const t:Record<Act,()=>void>={tidur:()=>this.p3.rest(),masak:()=>this.p3.cook(),warung:()=>closed(this.s)?this.say('Toko tutup, buka pukul 06.00.'):this.p3.shop('warung'),tani:()=>closed(this.s)?this.say('Toko tutup, buka pukul 06.00.'):this.p3.shop('tani'),bengkel:()=>this.p3.shop('bengkel'),papan:()=>this.p4.board(),koperasi:()=>this.p3.bank(),lemari:()=>this.p3.bag(),
      tulis:()=>this.say('Hari ini: gotong royong menjaga sungai tetap bersih.')};t[a]();
  }
  /** Warga yang sedang berada di ruangan ini, yang dekat pemain urut jarak. */
  private drawGuests(dt:number){
    const here=this.folk.list.filter(n=>n.room===this.room!.id);const near:{n:Npc;d:number}[]=[];
    this.guests.forEach((g,n)=>{if(!here.includes(n)){g.destroy();this.guests.delete(n);this.guestAt.delete(n)}});
    // tamu interior berjalan santai antar titik bebas perabot, berhenti & menghadap pemain bila dekat/dialog terbuka
    const pick=(st:{x:number;y:number})=>{
      for(let k=0;k<14;k++){const[x,y]=k<6?(()=>{const[a,b]=stand[Math.floor(Math.random()*stand.length)];return[RX+a,RY+b] as [number,number]})():[RX+56+Math.random()*528,RY+150+Math.random()*242] as [number,number];
        if(this.roomBlocked(x,y)||Math.hypot(x-st.x,y-st.y)<70||Math.hypot(x-this.rp.x,y-this.rp.y)<64||Math.hypot(x-this.room!.exit.x,y-this.room!.exit.y)<72)continue;
        if([...this.guestAt.values()].some(o=>o!==st&&Math.hypot(x-o.x,y-o.y)<52))continue;
        return[x,y] as [number,number]}
      return[st.x,st.y] as [number,number]};
    here.forEach((n,i)=>{
      let st=this.guestAt.get(n);
      if(!st){let[x,y]=(()=>{const[a,b]=stand[i%stand.length];return[RX+a,RY+b] as [number,number]})();
        // titik stand bisa di dalam perabot ruangan tertentu (mis. meja balai): geser ke titik bebas terdekat
        if(this.roomBlocked(x,y))outer:for(let r=16;r<220;r+=16)for(let a=0;a<6.3;a+=.5){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(!this.roomBlocked(px,py)){x=px;y=py;break outer}}
        st={x,y,tx:x,ty:y,wait:1+((n.i*37)%30)/10,t:0,dir:0};this.guestAt.set(n,st)}
      const dp=Math.hypot(st.x-this.rp.x,st.y-this.rp.y);let f=idleFrame(this.time.now,n.i);
      if(isOpen()||dp<48){st.dir=Math.abs(this.rp.x-st.x)>Math.abs(this.rp.y-st.y)?(this.rp.x<st.x?1:2):(this.rp.y<st.y?3:0);st.t=0}
      else if(st.wait>0){st.wait-=dt;st.t=0}
      else{
        const dx=st.tx-st.x,dy=st.ty-st.y,d=Math.hypot(dx,dy),v=52*dt;
        if(d<6){st.wait=1.6+Math.random()*3.2;[st.tx,st.ty]=pick(st)}
        else{const mx=dx/d*Math.min(v,d),my=dy/d*Math.min(v,d);let moved=false;
          const terjebak=this.roomBlocked(st.x,st.y);
          if(terjebak||!this.roomBlocked(st.x+mx,st.y)){st.x+=mx;moved=true}
          if(terjebak||!this.roomBlocked(st.x,st.y+my)){st.y+=my;moved=true}
          if(!moved){st.wait=.5;[st.tx,st.ty]=pick(st)}
          st.dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);st.t+=dt*7;f=1+2*(Math.floor(st.t)%2)}
      }
      if(dp<55)near.push({n,d:dp});
      let g=this.guests.get(n);if(!g){g=this.add.image(st.x,st.y,this.folk.key(n,0,0)).setOrigin(.5,.9);this.guests.set(n,g)}
      g.setTexture(this.folk.key(n,st.dir,f)).setPosition(st.x,st.y).setScale(this.folk.scale(n)).setDepth(st.y)});
    return near.sort((a,b)=>a.d-b.d).map(o=>o.n);
  }
  /** Satu warga langsung diajak bicara; lebih dari satu: popup pilihan dulu. */
  private talkNear(list:Npc[],hot?:{label:string;act:Act}){
    if(list.length<2)return this.talk(list[0],hot);
    dialog('Pilih warga','Ada beberapa warga berdekatan. Mau bicara dengan siapa?',[...list.map(n=>[n.name,()=>this.talk(n,hot)] as [string,()=>void]),['Batal',()=>{}]]);
  }
  private indoor(dt:number,a:{x:number;y:number;run:boolean}){
    const s=this.s,r=this.room!,moving=Math.hypot(a.x,a.y)>.15,p=this.rp,v=a.run?190:130;
    if(moving){
      if(!this.roomBlocked(p.x+a.x*v*dt,p.y))p.x+=a.x*v*dt;
      if(!this.roomBlocked(p.x,p.y+a.y*v*dt))p.y+=a.y*v*dt;
      this.dir=Math.abs(a.x)>Math.abs(a.y)?(a.x<0?1:2):(a.y<0?3:0);this.t+=dt*11;
    }else this.t=0;
    s.stamina=Phaser.Math.Clamp(s.stamina+(moving?1:3)*dt,0,100);
    this.p.setTexture(this.pTex(this.dir,moving?1+Math.floor(this.t)%WALK:idleFrame(this.time.now,0))).setPosition(p.x,p.y).setDepth(p.y).setAngle(0).setVisible(true).setScale(1/DPR);
    const who=this.drawGuests(dt),hot=r.hots.find(h=>Math.hypot(h.x-p.x,h.y-p.y)<52),out=Math.hypot(r.exit.x-p.x,r.exit.y-p.y)<44;
    if(isOpen())input.act=false;
    if(input.act){input.act=false;if(out)this.leave();else if(who.length)this.talkNear(who,hot);else if(hot)this.use(hot.act)}
    if((this.toastT-=dt)<0)this.toast.textContent=out?'Keluar: tekan Aksi / E':who.length>1?`${who.length} warga dekat: tekan Aksi / E untuk memilih`:who.length?`${who[0].name}: tekan Aksi / E`:hot?`${hot.label}: tekan Aksi / E`:'';
  }
  private errs=0;private fpsAcc=0;private fpsN=0;private ecoAuto=false;
  update(_:number,ms:number){
    try{this.frame(ms);this.hidup.tick(Math.min(ms,50)/1000,this.s.minutes/60,this.weather,this.night_(),this.room?this.roomId:this.sitting?'saung':this.s.usaha.kota?'kota':'')}
    catch(e){if(this.errs++<5)console.error('frame',e)}
  }
  private night_(){const h=this.s.minutes/60;return h<4.5||h>=19?1:h<6?(6-h)/1.5:h>=17?(h-17)/2:0}
  private roomId='';
  private frame(ms:number){
    if(innerHeight>innerWidth){input.x=input.y=0;input.run=false;return}
    if(!this.ecoAuto&&(this.water||this.d4||this.amb)){this.fpsAcc+=ms;if(++this.fpsN>=30){const avg=this.fpsAcc/this.fpsN;this.fpsAcc=0;this.fpsN=0;
      if(avg>22){this.ecoAuto=true;document.body.classList.add('eco-auto');this.water=undefined;this.d4=undefined;this.amb=undefined;this.emitters.forEach(e=>e.setVisible(false));this.say('Mode hemat otomatis aktif agar tidak lag.')}}}
    const dt=Math.min(ms,50)/1000,gm=dt*.4,s=this.s;
    if(this.sitting&&input.act&&!isOpen()){input.act=false;this.stand()}
    const a=isOpen()||this.sitting?{x:0,y:0,run:false}:axis(),moving=Math.hypot(a.x,a.y)>.15;
    if(s.stamina<=0)this.tired=true;if(s.stamina>25)this.tired=false;
    if(s.minutes+gm>=1440)s.day++;s.minutes=(s.minutes+gm)%1440;
    const h=s.minutes/60;this.sleepCheck(h);
    // dekat tepi utara kamera menengadah sehingga langit dan bukit terlihat
    this.cameras.main.setFollowOffset(0,this.room||s.usaha.kota?0:Math.max(0,360-s.y)*.75);
    const dark=this.sky(dt,h,this.room?0:this.weather);
    this.amb?.(dt,h,dark,this.weather===2,!!this.room);this.horizon(dt,h,this.weather);this.debug?.();
    this.fx!.update(dt);this.p5.tick(dt);this.usaha.tick(dt);this.usaha2.tick(dt);this.usaha3.tick(dt);this.usaha4.tick(dt);this.desa3.tick();this.usaha5.tick(dt);this.ktp.tick(dt);this.tutorial.tick(dt);this.rescueTick(dt);this.karyawan.tick(dt);this.pekerja.tick(dt);this.kota.tick(dt,dark);this.desa2.tick(dt);this.p4.tick(dt);this.p3.tick(gm,this.weather===2);this.u2.tick();if((this.markT-=dt)<0){this.markT=.2;this.mark()}
    if(this.cfg.sound&&(this.birdT-=dt)<0){if(dark<.5&&!this.room)chirp();this.birdT=4+Math.random()*6}
    this.life(dt);
    if(this.room)this.indoor(dt,a);else this.outdoor(dt,a,dark);
    this.waterT+=dt;if(this.waterT>=1/15){const wdt=this.waterT;this.waterT=0;this.water?.(wdt,h,this.room?[]:[{key:this.p.texture.key,x:this.p.x,y:this.p.y,sx:1/DPR,sy:1/DPR,flip:false},...this.folk.list.filter(n=>this.folk.visible(n)).map(n=>({key:n.img!.texture.key,x:n.x,y:n.y,sx:this.folk.scale(n),sy:this.folk.scale(n),flip:false}))]);}
    this.d4T+=dt;if(this.d4&&this.d4T>=1/30){const ddt=this.d4T;this.d4T=0;
      // kaki yang sedang di luar ruangan, untuk bayangan lembut
      const f=this.feet;f.length=0;
      if(!this.room){f.push({x:this.p.x,y:this.p.y,w:this.s.p5.ride>=0?84:40});
        for(const n of this.folk.list)if(this.folk.visible(n))f.push({x:n.x,y:n.y,w:36});
        for(const a of this.actors)f.push({x:a.x,y:a.y,w:/sapi|kambing/.test(a.key)?64:34})}
      this.d4(ddt,h,dark,this.weather,!!this.room,this.p,f);
    }
    this.drawHud(dt,h,dark);
    this.mabar?.tick(dt,this.dir,this.t?1+Math.floor(this.t)%WALK:0);
  }
  private startSit(x:number,y:number){
    if(this.s.p5.ride>=0)return this.say('Turun dari kendaraan dulu untuk duduk di saung.');
    this.sitting={x,y};this.s.x=x;this.s.y=y;this.dir=0;this.t=0;input.x=input.y=0;input.run=false;input.act=false;
    if(this.bangunBtn)this.bangunBtn.style.display='';
    this.say(this.weather===2?'Duduk neduh di saung. Badan kering, stamina pulih. Tekan Bangun untuk berdiri.':'Duduk istirahat di saung. Stamina pulih. Tekan Bangun untuk berdiri.');
    storeSave(this.s);
  }
  private stand(){
    if(!this.sitting)return;this.sitting=undefined;if(this.bangunBtn)this.bangunBtn.style.display='none';
    this.s.y+=48;this.dir=0;this.say('Berdiri lagi.');storeSave(this.s);
  }
  private outdoor(dt:number,a:{x:number;y:number;run:boolean},dark:number){
    const s=this.s;if(this.rescue){input.act=false;return} // sedang digotong warga
    const moving=Math.hypot(a.x,a.y)>.15;
    if(this.sitting){ // duduk diam di bangku: tidak bisa gerak, neduh hujan, stamina pulih
      s.x=this.sitting.x;s.y=this.sitting.y;
      s.stamina=Phaser.Math.Clamp(s.stamina+8*dt,0,100);
      const blink=Math.floor(this.time.now/2600)%5===4;
      this.p.setTexture(blink?'psit1':'psit0').setPosition(s.x,s.y).setDepth(s.y+60).setAngle(0).setVisible(true).setScale(1/DPR);
      this.lamps.forEach(l=>l.setAlpha(dark*(.85+Math.sin(this.time.now/170+l.x)*.08)));
      if((this.toastT-=dt)<0)this.toast.textContent=this.weather===2?'Neduh di saung, kering. Tekan Bangun untuk berdiri.':'Duduk di saung. Tekan Bangun untuk berdiri.';
      input.act=false;return;
    }
    if(s.usaha.kota){const run=moving&&a.run&&!this.tired,v=run?250:140;
      if(moving){if(!this.blocked(s.x+a.x*v*dt,s.y))s.x+=a.x*v*dt;if(!this.blocked(s.x,s.y+a.y*v*dt))s.y+=a.y*v*dt;
        this.dir=Math.abs(a.x)>Math.abs(a.y)?(a.x<0?1:2):(a.y<0?3:0);this.t+=dt*(run?18:11)}else this.t=0;
      s.stamina=Phaser.Math.Clamp(s.stamina+(run?-10:moving?1:3)*dt,0,100);
      const f=moving?1+Math.floor(this.t)%WALK:idleFrame(this.time.now,0);
      this.p.setTexture(this.pTex(this.dir,f)).setPosition(s.x,s.y).setDepth(s.y).setAngle(run?a.x*5:0).setScale(1/DPR);
      const spot=isOpen()?undefined:this.kota.find(s.x,s.y);
      if(input.act&&spot){input.act=false;spot.run()}
      if((this.toastT-=dt)<0)this.toast.textContent=spot?`${spot.label}: tekan Aksi / E`:'';
      if((this.cullT-=dt)<0){this.cullT=.12;this.cull()}
      return}
    const ride=this.p5.speed(),run=!ride&&moving&&a.run&&!this.tired,v=ride||(run?250:140);
    if(moving){
      if(!this.blocked(s.x+a.x*v*dt,s.y))s.x+=a.x*v*dt;
      if(!this.blocked(s.x,s.y+a.y*v*dt))s.y+=a.y*v*dt;
      this.dir=Math.abs(a.x)>Math.abs(a.y)?(a.x<0?1:2):(a.y<0?3:0);
      this.t+=dt*(run?18:11);
    }else this.t=0;
    s.stamina=Phaser.Math.Clamp(s.stamina+(run?(s.buff.k==='kuat'&&s.day*1440+s.minutes<s.buff.end?-5:-10):moving?1:3)*dt,0,100);
    const f=moving?1+Math.floor(this.t)%WALK:idleFrame(this.time.now,0);
    if(!ride&&moving&&f!==this.foot&&(f===3||f===7)){if(this.cfg.sound)step(s.y>980&&s.y<1860);if(this.cfg.particles)this.dust.emitParticleAt(s.x,s.y-2)}this.foot=f;
    this.p.setTexture(this.pTex(this.dir,f)).setPosition(s.x,s.y).setDepth(s.y).setAngle(run?a.x*5:0)
      .setScale(1/DPR,(moving?1:1+Math.sin(this.time.now/450)*.012)/DPR);
    if((this.work-=dt)>0&&s.p5.ride<0)this.p.setTexture(this.pTex(this.dir,WORK+(Math.floor(this.time.now/140)&1)));
    this.p5.draw(dt,moving,a.x,this.p,this.dust);
    if((this.cullT-=dt)<0){this.cullT=.12;this.cull()}
    if(dark>.02){this.lampOn=true;this.lamps.forEach(l=>{if(l.visible)l.setAlpha(dark*(.85+Math.sin(this.time.now/170+l.x)*.08))})}else if(this.lampOn){this.lampOn=false;this.lamps.forEach(l=>l.setAlpha(0))}
    const door=doors.find(d=>Math.hypot(d.x-s.x,d.y-s.y)<38);
    const nearNpcs=this.folk.list.filter(n=>this.folk.visible(n)&&Math.hypot(n.x-s.x,n.y-s.y)<70)
      .sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y));
    const who=nearNpcs[0];
    const crop=s.quest===1?this.gold.find(g=>g.visible&&Math.hypot(g.x-s.x,g.y-s.y)<50):undefined;
    if(isOpen())input.act=false;
    const mine=isOpen()?undefined:this.p4.find(s.x,s.y);
    const own=isOpen()?undefined:this.desa2.find(s.x,s.y)??this.kota.find(s.x,s.y)??this.p5.find(s.x,s.y)??this.usaha.find(s.x,s.y)??this.usaha2.find(s.x,s.y)??this.usaha3.find(s.x,s.y)??this.usaha4.find(s.x,s.y)??this.usaha5.find(s.x,s.y)??this.ktp.find(s.x,s.y)??this.desa3.find(s.x,s.y)??this.pekerja.find(s.x,s.y)??this.karyawan.find(s.x,s.y),useOwn=!!own&&(s.p5.ride>=0||own.label.startsWith('Terminal:')||/Kebun Teh|Tambang Sukamaju|Pantai Sukamaju|Gunung & Camping|Puskesmas|Homestay|Ojek Desa|Bank Desa|Bengkel Modif|Hajatan|Pos Ronda|Masjid Besar|Balai Desa Baru|SD Sukamaju Baru|Danau Besar/.test(own.label)||!who&&!mine);
    if(input.act&&door&&s.p5.ride<0&&!(mine&&mine.job)){input.act=false;this.enter(door);return}
    if(input.act&&crop){input.act=false;crop.setVisible(false);s.padi++;this.say(`Padi dipanen (${s.padi}/5).`)}
    if(input.act&&useOwn){input.act=false;own!.run()}
    if(input.act&&mine&&(mine.job||!who)){input.act=false;mine.run()}
    if(input.act&&who){input.act=false;this.talkNear(nearNpcs)}
    const job=isOpen()?undefined:this.p3.find(s.x,s.y);
    if(input.act&&job&&!who&&!crop){input.act=false;job.run()}
    const near=spots.find(o=>Math.hypot(o.x-s.x,o.y-s.y)<90);
    if(input.act){input.act=false;
      if(near){if(near.rest&&near.label!=='Saung'){s.stamina=100;}this.toast.textContent=near.label==='Sumur'?drawWell(s):near.text;this.toastT=3}}
    if((this.toastT-=dt)<0)this.toast.textContent=door&&s.p5.ride<0&&!(mine&&mine.job)?`Masuk ${door.room.startsWith('warga')?'Rumah '+this.folk.list.filter(n=>n.home===door.room).map(n=>n.name.replace(/\s*\(.*\)/,'')).join(', '):door.name}: tekan Aksi / E`:crop?'Aksi: panen padi':useOwn?`${own!.label}: tekan Aksi / E`:mine&&(mine.job||!who)?`${mine.label}: tekan Aksi / E`:nearNpcs.length>1?`${nearNpcs.length} warga dekat: tekan Aksi / E untuk memilih`:who?`${who.name}: tekan Aksi / E`:job?`${job.label}: tekan Aksi / E`:near?`${near.label}: tekan Aksi / E`:'';
  }
  private drawHud(dt:number,h:number,dark:number){
    const s=this.s;
    const zone=this.room?.name??(s.usaha.kota?'Kota Sebelah':zones.find(([,r])=>s.x>=r.x&&s.x<r.x+r.w&&s.y>=r.y&&s.y<r.y+r.h)?.[0]??'');
    const esc=s.name.replace(/[<&]/g,'');
    const phase=h<5||h>=19?'Malam':h<11?'Pagi':h<15?'Siang':'Sore';
    // 1.40 anti-lag: string HUD hanya dibangun ulang bila nilainya berubah
    const hk=[esc,Math.round(s.hp),Math.round(s.stamina),Math.round(s.food),Math.round(s.water),lvl(s.xp),s.p4.main,Object.keys(s.talked).length,s.p4.done,s.p4.harvest,Object.values(s.rel).filter(r=>r>=30).length,this.tutorial?.info()?.n??-1].join('|');
    const html=hk===this.hudKey?this.hudText:`<div class="nama">${esc} ${ico('pencil',13)}</div>`+bar('HP',s.hp,'#ff5a6e')+bar('Stamina',s.stamina,'#8fd16a')+bar('Lapar',s.food,'#f0a13c')+bar('Haus',s.water,'#4db2ff');
    if(hk!==this.hudKey||!this.hud.firstChild){this.hudKey=hk;this.hud.innerHTML=this.hudText=html;const lv=document.getElementById('lv');if(lv)lv.textContent='Lv.'+lvl(s.xp);
      const qc=document.getElementById('questcard');if(qc){const mains:[string,string,number,number][]=[['Kenal Desa','Bicara dengan 5 warga',Object.keys(s.talked).length,5],['Bantu Warga','Selesaikan 2 pekerjaan',s.p4.done,2],['Panen Besar','Panen 5 petak lahan sendiri',s.p4.harvest,5],['Festival Desa','Akrab dengan 3 warga',Object.values(s.rel).filter(r=>r>=30).length,3]];
        const q=mains[s.p4.main],turInfo=this.tutorial?.info();qc.innerHTML=turInfo?`<div class="qt">${ico('quest',16)} ${turInfo.judul}</div><div class="qn">${turInfo.tujuan}</div><div class="qd">Wajib keliling tata letak area (${turInfo.n} / ${turInfo.total})</div><div class="qbar"><i style="width:${turInfo.n/turInfo.total*100}%"></i></div>`:q?`<div class="qt">${ico('quest',16)} Quest Utama</div><div class="qn">${q[0]}</div><div class="qd">${q[1]} (${Math.min(q[2],q[3])} / ${q[3]})</div><div class="qbar"><i style="width:${Math.min(100,q[2]/q[3]*100)}%"></i></div>`:`<div class="qt">${ico('trophy',16)} Quest Utama</div><div class="qn">Festival Desa</div><div class="qd">Semua quest utama selesai. Nikmati hidup di Sukamaju!</div>`}}
    const tk=[Math.floor(s.minutes),s.day,s.money,zone,this.weather,dark<.5,s.quest,s.padi,s.p5.rep,this.p4.info(),this.u2.info()].join('|');
    const top=tk===this.topKey?this.topText:`<div class="pills"><span class="pill">${ico(dark<.5?'sun':'moon',17)} ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor(s.minutes%60)).padStart(2,'0')} ${phase} · Hari ${s.day}</span><span class="pill">${ico('coin',17)} Rp ${s.money.toLocaleString('id-ID')} <span class="plus">+</span></span></div><span class="pill zona">${ico('heart',14)} <b>${zone||'Desa Sukamaju'}</b> · ${['Cerah','Mendung','Hujan'][this.weather]} · ${repName(s)}${this.p4.info()}${this.u2.info()}${s.quest===1?` · Panen Padi ${s.padi}/5`:''}</span>`;
    const bar2=document.querySelector('.top');if(bar2&&(tk!==this.topKey||!bar2.firstChild)){this.topKey=tk;bar2.innerHTML=this.topText=top}
    if(!this.room&&(this.dot-=dt)<0){this.dot=.4;if(s.usaha.kota)this.kota.mini(this.map);else{const m=this.map,view=[350,700,1400,2800][this.miniZoom],k=130/view,ox=s.x-view/2,oy=s.y-view/2;m.fillStyle='#4f7c30';m.fillRect(0,0,130,130);
      {const gi=this.textures.get('ground').getSourceImage() as HTMLCanvasElement,gs=gi.width/W; // potong sumber: jangan skala seluruh tanah tiap 0,4 dtk (1.40)
       const sx=Math.max(0,ox),sy=Math.max(0,oy),ex=Math.min(W,ox+view),ey=Math.min(H,oy+view);
       if(ex>sx&&ey>sy)m.drawImage(gi,sx*gs,sy*gs,(ex-sx)*gs,(ey-sy)*gs,(sx-ox)*k,(sy-oy)*k,(ex-sx)*k,(ey-sy)*k)}
      m.fillStyle='#b4452f';for(const r of this.solids)if(r.w>110&&r.h>60&&r.h<200&&r.w<=310)m.fillRect((r.x-ox)*k,(r.y-oy-30)*k,r.w*k,(r.h+30)*k);
      m.fillStyle='#ffd34d';m.strokeStyle='#ffe9bd88';for(const[,r]of zones)m.strokeRect((r.x-ox)*k,(r.y-oy)*k,r.w*k,r.h*k);
      m.fillStyle='#ffd34d';for(const n of this.folk.list)if(this.folk.visible(n))m.fillRect((n.x-ox)*k-2,(n.y-oy)*k-2,4,4);
      this.p5.mini(m,ox,oy,k);this.usaha.mini(m,ox,oy,k);this.usaha2.mini(m,ox,oy,k);this.usaha3.mini(m,ox,oy,k);this.usaha4.mini(m,ox,oy,k);this.usaha5.mini(m,ox,oy,k);this.desa3.mini(m,ox,oy,k);const g=this.p4.point();if(g){m.fillStyle='#ff3b30';m.beginPath();m.arc(Phaser.Math.Clamp((g[0]-ox)*k,6,124),Phaser.Math.Clamp((g[1]-oy)*k,6,124),6,0,7);m.fill()}
      // arahan misi: penanda berdenyut, terjepit di tepi + panah bila tujuan di luar jangkauan
      const pulse=7+Math.sin(this.time.now/220)*1.6;m.font='bold 11px sans-serif';m.textAlign='center';m.textBaseline='middle';
      for(const tg of this.targets()){const rx=(tg.x-ox)*k,ry=(tg.y-oy)*k,cx=Phaser.Math.Clamp(rx,11,119),cy=Phaser.Math.Clamp(ry,11,119),off=cx!==rx||cy!==ry;
        m.fillStyle=tg.col;m.strokeStyle='#2a190b';m.lineWidth=2;m.beginPath();m.arc(cx,cy,pulse,0,7);m.fill();m.stroke();
        m.fillStyle='#2a190b';m.fillText(tg.ch,cx,cy+.5);
        if(off){const a=Math.atan2(ry-65,rx-65);m.fillStyle=tg.col;m.beginPath();m.moveTo(cx+Math.cos(a)*11,cy+Math.sin(a)*11);m.lineTo(cx+Math.cos(a+2.5)*7,cy+Math.sin(a+2.5)*7);m.lineTo(cx+Math.cos(a-2.5)*7,cy+Math.sin(a-2.5)*7);m.fill()}}
      m.fillStyle='#fff';m.beginPath();m.arc(65,65,4,0,7);m.fill();m.strokeStyle='#2a190b';m.stroke()}}
    if((this.saveT+=dt)>8){this.saveT=0;storeSave(s)}
  }
  // Pingsan kelaparan/kehausan: warga menggotong pemain ke Puskesmas untuk berobat
  private rescueTick(dt:number){
    const s=this.s;
    if(!this.rescue){
      if(s.hp>0||this.room||s.usaha.kota)return;
      const sebab=!s.food&&!s.water?'kelaparan dan kehausan':!s.food?'kelaparan':'kehausan';
      input.x=input.y=0;input.run=false;
      const warga=[0,1].map(i=>{
        const k='gotong'+i;
        if(!this.textures.exists(k))tex(this,k,96,126,c=>hero(c,0,0,i?'#4a6fa5':'#c4674a','#3a3f6a','',i),DPR);
        return this.add.image(s.x+(i?46:-46),s.y,k).setOrigin(.5,.91).setScale(1/DPR).setDepth(s.y+1).setData('nocull',1)});
      const label=this.add.text(s.x,s.y-110,'Warga menggotongmu ke Puskesmas…',{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#7a2a1a',padding:{x:7,y:3}}).setOrigin(.5).setDepth(s.y+60).setData('nocull',1);
      this.rescue={path:this.nav.path([s.x,s.y],[800,2460]),warga,label};
      dialog('Pingsan '+sebab,
        `Darahmu habis karena ${sebab}. Warga menemukanmu dan <b>menggotongmu berjalan ke Puskesmas</b> untuk berobat. Lain kali makan dan minum sebelum lapar/haus habis!`,
        [['Digotong warga…',()=>{}]]);
      return;
    }
    const r=this.rescue;
    while(r.path.length&&Math.hypot(r.path[0][0]-s.x,r.path[0][1]-s.y)<=6)r.path.shift();
    if(!r.path.length){ // sampai puskesmas: berobat
      r.warga.forEach(w=>w.destroy());r.label.destroy();this.rescue=undefined;
      const biaya=Math.min(s.money,50000);s.money-=biaya;s.spent+=biaya;
      s.hp=60;s.food=Math.max(s.food,50);s.water=Math.max(s.water,50);s.stamina=60;
      s.minutes+=120;if(s.minutes>=1440){s.minutes-=1440;s.day++}
      s.log=[`H${s.day} Berobat puskesmas -Rp${biaya.toLocaleString('id-ID')}`,...s.log].slice(0,12);
      this.p.setAngle(0);storeSave(s);
      dialog('Berobat di Puskesmas',
        `Kamu diobati di Puskesmas setelah digotong warga. Biaya berobat Rp${biaya.toLocaleString('id-ID')}${biaya<50000?' (uangmu kurang, sisanya dibantu warga)':''}. HP, lapar, haus, dan stamina pulih sebagian. Jaga makan dan minummu!`,
        [['Terima kasih, warga',()=>this.say('Sudah berobat di Puskesmas. Jaga makan dan minum!')]]);
      return;
    }
    const[tx,ty]=r.path[0],dx=tx-s.x,dy=ty-s.y,dist=Math.hypot(dx,dy),step=Math.min(dist,235*dt);
    s.x+=dx/dist*step;s.y+=dy/dist*step;
    const dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);
    const f=1+2*(Math.floor(this.time.now/170)%4);
    r.warga.forEach((w,i)=>{const k='gotong'+i;
      const kk=k+'_'+dir+f;
      if(!this.textures.exists(kk))tex(this,kk,96,126,c=>hero(c,dir,f,i?'#4a6fa5':'#c4674a','#3a3f6a','',i),DPR);
      w.setTexture(kk).setPosition(s.x+(i?46:-46),s.y).setDepth(s.y+1)});
    r.label.setPosition(s.x,s.y-110).setDepth(s.y+60);
    this.p.setPosition(s.x,s.y-26).setAngle(90).setDepth(s.y+2); // terbaring digotong
  }
  private say(t:string){if(this.fx?.event(t))this.work=.7;this.toast.textContent=t;this.toastT=3}
  private spawn(){
    this.actors=[];this.gold=[];
    const add=(key:string,x:number,y:number,range:number,name?:string)=>this.actors.push({img:this.add.image(x,y,key+(name?'00':'')).setOrigin(.5,.9),key,x,y,bx:x,t:0,range,name});
    this.nav=new Nav(this.solids,W,H);this.folk=new Folk(this,this.nav);
    const beasts:[string,number,number][]=[['ayam',330,640],['ayam',700,470],['bebek',1760,1120],['bebek',1730,1160],['sapi',1520,2180],['sapi',1660,2270],['kambing',1700,2180],['anjing',1000,620],['kucing',1240,480]];
    for(const[k,x,y]of beasts){for(let i=0;i<5;i++){const key=i?k+i:k;if(!this.textures.exists(key))tex(this,key,96,80,c=>animal(c,k,i),DPR)}add(k,x,y,40);this.actors[this.actors.length-1].img.setScale(1.35/DPR)}
    tex(this,'gold',60,44,c=>{for(let i=0;i<40;i++)dab(c,6+(i*13)%50,10+(i*7)%28,2,7,i%3?'#e8c33c':'#f7df7a')});
    this.marks=[];M.get(this.s,M.DARTO);
    for(const nd of nodes){const g=this.add.graphics().setDepth(nd.y);
      g.fillStyle(0x12200a,.22).fillEllipse(nd.x+6,nd.y+2,64,14,10);
      if(nd.mine){g.fillStyle(0x5a524a).fillTriangle(nd.x-38,nd.y,nd.x-8,nd.y-52,nd.x+16,nd.y);
        g.fillStyle(0x7d746a).fillTriangle(nd.x-8,nd.y-52,nd.x+40,nd.y,nd.x+16,nd.y);
        g.fillStyle(0x8d847a).fillTriangle(nd.x-22,nd.y-26,nd.x-8,nd.y-52,nd.x+4,nd.y-24);
        g.fillStyle(nd.color).fillCircle(nd.x-12,nd.y-18,6).fillCircle(nd.x+14,nd.y-12,5).fillCircle(nd.x+2,nd.y-32,4);
        g.lineStyle(2,0x3a342e).lineBetween(nd.x-30,nd.y-4,nd.x-4,nd.y-40).lineBetween(nd.x+30,nd.y-6,nd.x+6,nd.y-38)}
      else{g.fillStyle(0x6b4a2a).fillTriangle(nd.x-9,nd.y,nd.x-3,nd.y-44,nd.x+5,nd.y-44).fillTriangle(nd.x+9,nd.y,nd.x+5,nd.y-44,nd.x+3,nd.y);
        g.lineStyle(5,0x5a371b).lineBetween(nd.x,nd.y-38,nd.x-24,nd.y-62).lineBetween(nd.x,nd.y-42,nd.x+24,nd.y-66);
        for(const[cx,cy,r,col]of[[-24,-66,24,0x2f6a26],[24,-70,24,0x35662a],[0,-84,28,0x4f8633],[-8,-58,20,0x77a83f]] as [number,number,number,number][])
          g.fillStyle(col).fillCircle(nd.x+cx,nd.y+cy,r);
        g.fillStyle(nd.color);for(const[fx,fy]of[[-26,-64],[14,-78],[28,-58],[-4,-48],[6,-92]])g.fillCircle(nd.x+fx,nd.y+fy,5);
        g.fillStyle(0xffffff,.8);for(const[fx,fy]of[[-28,-66],[12,-80],[26,-60]])g.fillCircle(nd.x+fx,nd.y+fy,1.6)}}
    for(let i=0;i<5;i++)this.gold.push(this.add.image(640+i*60,1130,'gold').setDepth(1100).setVisible(this.s.quest===1&&i>=this.s.padi));
  }
  private life(dt:number){
    const s=this.s;
    for(const n of this.actors){
      const stop=n.name&&Math.hypot(n.x-s.x,n.y-s.y)<80;
      if(!stop)n.t+=dt*(!n.name&&Math.sin(n.t*1.7)>.55?.18:.5);
      const right=Math.cos(n.t)>0;if(n.name||Math.sin(n.t*1.7)<=.55)n.x=n.bx+Math.sin(n.t)*n.range;n.img.setPosition(n.x,n.y).setDepth(n.y);
      if(n.name)n.img.setTexture(n.key+(stop||!n.range?'00':`${right?2:1}${1+Math.floor(n.t*12)%4}`));
      else{const eat=Math.sin(n.t*1.7)>.55,i=eat?4:Math.floor(n.t*14)%4;n.img.setTexture(i?n.key+i:n.key).setFlipX(!right)}
    }
    s.food=Math.max(0,s.food-dt*.12);s.water=Math.max(0,s.water-dt*.18);
    if(!s.food||!s.water)s.hp=Math.max(0,s.hp-dt*1.6);else s.hp=Math.min(100,s.hp+dt*.5); // lapar/haus habis: darah berkurang sampai pingsan
    if((this.weatherT-=dt)<0){this.weatherT=150+Math.random()*150;this.weather=weatherFor(s.day)}
    this.folk.update(dt,s.minutes/60,this.weather===2,this.room?-9999:s.x,this.room?-9999:s.y,this.cameras.main.worldView);
  }
  private talk(n:Npc,hot?:{label:string;act:Act}){
    const s=this.s,name=n.name;faces[name]??=this.folk.face(n);
    if(s.talked[name]!==s.day){s.talked[name]=s.day;s.rel[name]=Math.min(100,(s.rel[name]??0)+5)}
    // aksi tempat yang tertutup oleh warga tetap bisa dipakai
    const here=this.room?undefined:this.desa2.find(s.x,s.y)??this.kota.find(s.x,s.y)??this.p4.find(s.x,s.y)??this.p5.find(s.x,s.y)??this.usaha.find(s.x,s.y)??this.usaha2.find(s.x,s.y)??this.usaha3.find(s.x,s.y)??this.usaha4.find(s.x,s.y)??this.usaha5.find(s.x,s.y)??this.ktp.find(s.x,s.y)??this.desa3.find(s.x,s.y)??this.pekerja.find(s.x,s.y)??this.karyawan.find(s.x,s.y)??this.p3.find(s.x,s.y);
    dialog(name,`${s.rel[name]<=5?'Halo, selamat datang di Desa Sukamaju! ':''}${s.rel[name]>=70?'Sahabatku! ':s.rel[name]>=30?'Eh, kamu lagi. ':''}${n.line}<br><small>${level(s.rel[name])} · ${s.rel[name]}/100</small>`,[
      ...(Wg.penjual[name]?[['Belanja',()=>this.p3.shop(Wg.penjual[name])] as [string,()=>void]]:[]),
      ['Misi',()=>this.misi(n)],
      ...M.waiting(s,name,g=>this.job(g)).map(g=>[`Sampaikan titipan ${g}`,()=>{s.misi[g].sent=1;storeSave(s);this.say(`Sudah diterima. Kembali ke ${g}.`)}] as [string,()=>void]),
      ['Tanya Info',()=>dialog(name,Wg.info(s,name,n.job,s.minutes/60,this.weather===2),[['Kembali',()=>this.talk(n)],['Tutup',()=>{}]])],
      ...this.p4.talk(n),...this.u2.talk(n),...(here?[[`Di sini: ${here.label}`,here.run] as [string,()=>void]]:[]),...(hot?[[hot.label,()=>this.use(hot.act)] as [string,()=>void]]:[]),['Batal',()=>{}]]);
  }
  private job(name:string){return this.folk.list.find(n=>n.name===name)?.job??'pasar'}
  private misi(n:Npc){
    const s=this.s,name=n.name,m=M.get(s,name),q=M.quest(s,name,n.job,m?m.v:M.variant(s,n.i));
    const done=()=>{storeSave(s);this.gold.forEach((g,i)=>g.setVisible(s.quest===1&&i>=s.padi))};
    if(!m&&!this.givers().has(name))return this.say(`Tidak ada misi dariku hari ini. Pemberi misi hari ini: ${[...this.givers()].join(', ')}. Ikuti tanda ! di minimap.`);
    if(!m)return dialog(name,`${q.text}<br><small>Hadiah Rp${q.money.toLocaleString('id-ID')}, berlaku hari ini. Arahan tujuan tampil di minimap.</small>`,[['Terima',()=>{M.accept(s,name,n.i);done()}],['Nanti',()=>{}]]);
    if(m.st===2)return this.say('Misi hari ini sudah beres. Datang lagi besok.');
    const pay=M.turnIn(s,name,n.job);done();
    this.say(pay?`Misi selesai! +Rp${pay.toLocaleString('id-ID')}`:`Belum selesai. ${q.text}`);
  }
  private marks:Phaser.GameObjects.Text[]=[];
  private mark(){
    const s=this.s;this.gold.forEach((g,i)=>g.setVisible(s.quest===1&&i>=s.padi));const at=new Map<string,[number,number,number,string,string]>();
    const to=new Set(Object.keys(s.misi).map(g=>{const m=M.get(s,g);return m&&m.st===1&&!m.sent?M.quest(s,g,this.job(g),m.v).to:undefined}));
    for(const n of this.folk.list){
      const m=M.get(s,n.name),[rank,ch,col]=to.has(n.name)?[4,'>','#6cc8f5']:m?.st===2?[0,'','']:!m&&this.givers().has(n.name)?[1,'!','#ffd23f']:!m?[0,'','']:M.ready(s,n.name,n.job)?[3,'?','#8fd16a']:[2,'...','#ffffff'];
      if(!rank)continue;
      const d=n.room?doorOf(n.room):undefined;if(!d&&!this.folk.visible(n))continue;
      const k=n.room??n.name;if(rank>(at.get(k)?.[0]??0))at.set(k,[rank,d?d.x:n.x,d?d.y-70:n.y-78,ch,col]);
    }
    let i=0;for(const[,x,y,ch,col]of at.values()){const t=this.marks[i]??=this.add.text(0,0,'',{fontFamily:'sans-serif',fontSize:'26px',fontStyle:'bold',stroke:'#2a190b',strokeThickness:5}).setOrigin(.5,1).setDepth(5100);t.setPosition(x,y).setText(ch).setVisible(true);if(t.getData('c')!==col)t.setColor(col).setData('c',col);i++}
    for(;i<this.marks.length;i++)this.marks[i].setVisible(false);
  }

  private giverCache:{day:number;set:Set<string>}|undefined;
  private givers(){const d=this.s.day;if(this.giverCache?.day!==d)this.giverCache={day:d,set:M.daily(d,this.folk.list.filter(n=>n.job!=='bebas').map(n=>n.name))};return this.giverCache.set}
  private npcPos(name:string):[number,number]|undefined{const n=this.folk.list.find(v=>v.name===name);if(!n)return;const d=n.room?doorOf(n.room):undefined;return d?[d.x,d.y]:[n.x,n.y]}
  /** Tujuan tiap misi aktif + pemberi misi hari ini, untuk arahan minimap. */
  private targets():{x:number;y:number;ch:string;col:string}[]{
    const s=this.s,out:{x:number;y:number;ch:string;col:string}[]=[];
    for(const name of this.givers())if(!M.get(s,name)){const p=this.npcPos(name);if(p)out.push({x:p[0],y:p[1],ch:'!',col:'#ffd23f'})}
    for(const g of Object.keys(s.misi)){const m=M.get(s,g);if(!m||m.st===2)continue;const q=M.quest(s,g,this.job(g),m.v);
      if(q.to&&!m.sent){const p=this.npcPos(q.to);if(p)out.push({x:p[0],y:p[1],ch:'>',col:'#6cc8f5'})}
      else{const p=this.npcPos(g);if(p)out.push({x:p[0],y:p[1],ch:M.ready(s,g,this.job(g))?'?':'…',col:M.ready(s,g,this.job(g))?'#8fd16a':'#ffffff'})}}
    if(s.quest===1&&s.padi<5)out.push({x:700,y:1130,ch:'…',col:'#e8c33c'});
    const tur=this.tutorial?.target();if(tur)out.push({x:tur.x,y:tur.y,ch:'T',col:'#ffd34d'});
    if(this.sleepGuide||s.minutes>=1320){const p=this.sleepSpot();out.push({x:p[0],y:p[1],ch:'Z',col:'#b9a2ff'})}
    if(this.mabar?.active()){for(const p of this.mabar.players())if(p.name!==s.name)out.push({x:p.x,y:p.y,ch:'M',col:'#7fd16a'});
      const e=this.mabar.event();if(e)out.push({x:e.x,y:e.y,ch:'★',col:'#ffd23f'})}
    return out;
  }
  private sleepSpot():[number,number]{return this.s.usaha.kota?[5660,960]:this.s.p5.house>0?[2290,2270]:[420,1380]}
  private sleepCheck(h:number){
    const s=this.s;if(h<22||this.sleepDay===s.day||isOpen())return;this.sleepDay=s.day;
    const home=s.p5.house>0,near=!!this.room||Math.hypot(s.x-this.sleepSpot()[0],s.y-this.sleepSpot()[1])<110;
    dialog('Sudah jam 22.00',s.usaha.kota?'Sudah malam di kota. Tidur di Hotel Asri, atau istirahat di taman. Bus pulang berangkat lagi besok pagi.':home?'Sudah malam. Pulang dan tidur di rumahmu, tanda Z di minimap menunjukkan arahnya.':'Sudah malam. Kamu belum punya rumah, istirahatlah duduk di saung. Tidur hanya bisa di rumah. Tanda Z di minimap menunjukkan arahnya.',
      [...(near&&home?[['Tidur sekarang',()=>{this.sleepGuide=false;this.p3.rest()}] as [string,()=>void]]:near?[['Istirahat di saung',()=>{this.sleepGuide=false;this.p3.sit()}] as [string,()=>void]]:[]),
       ['Tunjukkan arah',()=>{this.sleepGuide=true;this.dot=0;this.say(home?'Ikuti tanda Z ke rumahmu.':'Ikuti tanda Z ke saung untuk istirahat.')}],
       ['Nanti dulu',()=>{this.sleepGuide=true}]]);
  }
  private bag(){if(!isOpen())this.p3.bag()}
}
