import {fotoMode,panelStat} from './album';
import Phaser from 'phaser';
import {riverX} from './world';
import {sfx,riverLevel,cry} from './audio';
import {lvl} from './p3';
import {Save,Settings,storeSave,parseSave,loadSettings} from './save';
import {settingsPanel} from './panel';
export function pauseMenu(sc:Phaser.Scene,s:Save){
  if(document.getElementById('dlg'))return;
  const before=JSON.stringify(loadSettings()),d=document.createElement('div');d.id='dlg';d.className='panel';document.getElementById('ui')!.append(d);sc.scene.pause();
  // jika menu Jeda tertimpa dialog lain, lanjutkan scene supaya tidak beku
  const ob=new MutationObserver(()=>{if(!d.isConnected){ob.disconnect();if(!d.dataset.done&&sc.scene.isPaused())sc.scene.resume()}});ob.observe(d.parentElement!,{childList:true});
  const slot=()=>{try{return localStorage.getItem('kl.manual')}catch{return null}};
  const main=(note='')=>{d.innerHTML=`<h3>Jeda</h3><p>${note}</p>`;
    const btn=(t:string,f:()=>void)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=f;d.append(b)};
    btn('Lanjut',()=>{d.dataset.done='1';d.remove();const now=loadSettings(),old=JSON.parse(before);
      const visual=['particles','eco','quality','gl','zoom'].some(k=>now[k as keyof typeof now]!==old[k]);
      if(visual){storeSave(s);sc.scene.restart(s)}else sc.scene.resume()});
    btn('Foto',()=>{d.style.display='none';fotoMode(sc,()=>{d.style.display=''})});
    btn('Statistik',()=>panelStat(d,s,()=>main()));
    btn('Ganti nama',()=>{d.innerHTML='<h3>Ganti nama</h3><p>Nama sekarang: <b></b></p>';d.querySelector('b')!.textContent=s.name;
      const inp=document.createElement('input');inp.id='nama-baru';inp.maxLength=16;inp.value=s.name;inp.placeholder='Nama baru (2-16 huruf)';
      inp.style.cssText='width:86%;padding:10px;font-size:16px;border-radius:8px;border:2px solid #c99a58;margin:6px auto;display:block;text-align:center';
      d.append(inp);
      btn('Simpan nama',()=>{const n=inp.value.trim().replace(/[<>&]/g,'').slice(0,16);
        if(n.length<2)return main('Nama minimal 2 huruf.');
        s.name=n;storeSave(s);d.dataset.done='1';d.remove();sc.scene.restart(s)});
      btn('Batal',()=>main());setTimeout(()=>inp.focus(),50)});
    btn('Pengaturan',()=>settingsPanel(d,()=>main()));
    btn('Simpan ke slot',()=>{try{localStorage.setItem('kl.manual',JSON.stringify(s));main('Tersimpan di slot.')}catch{main('Penyimpanan diblokir.')}});
    btn('Muat slot',()=>{const t=slot();if(!t)return main('Slot masih kosong.');let ok=null;try{ok=parseSave(JSON.parse(t))}catch{/* rusak */}if(!ok)return main('Slot rusak, tidak dimuat.');d.innerHTML='<h3>Muat slot?</h3><p>Progres sekarang akan diganti.</p>';
      btn('Ya, muat',()=>{d.dataset.done='1';d.remove();storeSave(ok!);sc.scene.restart(ok!)});btn('Batal',()=>main())});
    btn('Menu utama',()=>{d.dataset.done='1';d.remove();storeSave(s);sc.scene.start('menu')});
  };main();
}
export function makeFx(sc:Phaser.Scene,s:Save,cfg:Settings,statics:Phaser.GameObjects.Image[],festival:()=>boolean){
  const rich=!cfg.eco;
  const plants=rich?statics.filter(o=>/^(tree|palm|bamboo|bush)$/.test(o.texture.key)):[];
  // bendera balai desa dan jemuran
  const flag=[sc.add.rectangle(1012,2225,5,130,0x6a5a4a).setOrigin(.5,1),sc.add.rectangle(1015,2095,44,15,0xd23b30).setOrigin(0),sc.add.rectangle(1015,2110,44,15,0xf4f1e8).setOrigin(0)];
  flag.forEach(o=>o.setDepth(2226));
  sc.add.rectangle(330,455,150,2,0x4d3a2a).setDepth(455);
  const cloth=[0x2f6f8f,0xd9a13b,0xb8433a,0xf4f1e8].map((c,i)=>sc.add.rectangle(275+i*36,456,24,30,c).setOrigin(.5,0).setDepth(456));
  let cryT=4,boom=0,bunting=false,day=s.day,money=s.money,level=lvl(s.xp),frames=0,acc=0,swayT=0;
  const ui=document.getElementById('ui')!;
  const banner=(t:string,cls:string)=>{const d=document.createElement('div');d.className=cls;d.textContent=t;ui.append(d);setTimeout(()=>d.remove(),2200)};
  const meter=document.createElement('div');meter.id='fps';if(cfg.fps)ui.append(meter);
  function swing(x:number,y:number,col:number){
    const t=sc.add.container(x+16,y-42,[sc.add.rectangle(0,-14,5,34,0x8a5a30),sc.add.rectangle(7,-30,18,9,col)]).setDepth(y+5).setAngle(-50);
    sc.tweens.add({targets:t,angle:70,duration:170,yoyo:true,repeat:1,onComplete:()=>t.destroy()});
  }
  function drops(x:number,y:number,col:number){
    for(let i=0;i<8;i++){const d=sc.add.circle(x,y-20,3,col).setDepth(y+6);sc.tweens.add({targets:d,x:x+(Math.random()-.5)*60,y:y+Math.random()*10,alpha:0,duration:450,onComplete:()=>d.destroy()})}
  }
  function event(text:string){
    const{x,y}=s;let act=true;
    if(/dicangkul|Ditanam/.test(text)){swing(x,y,0xc8ccd0);sfx.dig()}
    else if(/Disiram|penyiram|Penyiram terisi/i.test(text)&&!/Butuh|kosong/.test(text)){swing(x,y,0x5aa7d0);drops(x,y,0x8fd4f5);sfx.water()}
    else if(/^Panen/.test(text)){swing(x,y,0xe0c040);drops(x,y,0xf0d060);sfx.harvest()}
    else if(/^Dapat .*!$|^Lepas|^Terlambat/.test(text)){drops(x,y,0xbfe8ff);sfx.splash()}
    else if(/selesai|Achievement/.test(text)){sfx.quest();act=false}
    else if(/: \d\/\d/.test(text))swing(x,y,0x9a9a9a);
    else act=false;
    return act;
  }
  function update(dt:number){
    const now=sc.time.now,v=sc.cameras.main.worldView;
    if((swayT-=dt)<0){swayT=1/15;for(const o of plants)if(o.visible)o.angle=Math.sin(now/900+o.x)*1.4} // goyang 15Hz cukup (1.40)
    flag[1].scaleX=.9+Math.sin(now/180)*.1;flag[2].scaleX=.9+Math.sin(now/180-1)*.1;
    cloth.forEach((c,i)=>c.angle=Math.sin(now/500+i)*7);
    riverLevel(Math.max(0,1-Math.abs(s.x-riverX(s.y))/450));
    if(!bunting&&festival()){bunting=true;for(let i=0;i<14;i++)sc.add.triangle(740+i*27,2050+Math.sin(i/13*3.14)*20,0,0,20,0,10,22,[0xd23b30,0xf0b830,0x3f7a3a][i%3]).setDepth(2500);banner('Festival Desa Sukamaju','banner')}
    if((cryT-=dt)<0){cryT=6+Math.random()*6;if(Math.hypot(s.x-1630,s.y-2250)<600)cry(140);else if(Math.hypot(s.x-330,s.y-640)<600)cry(900)}
    if(bunting&&rich&&(boom-=dt)<0){boom=.8;const x=740+Math.random()*350,y=1960+Math.random()*80,c=[0xff6b5a,0xffd34d,0x8fd16a,0x6cc8f5][Math.floor(Math.random()*4)];for(let i=0;i<10;i++){const d=sc.add.circle(x,y,3,c).setDepth(5002);sc.tweens.add({targets:d,x:x+Math.cos(i*.628)*50,y:y+Math.sin(i*.628)*50,alpha:0,duration:700,onComplete:()=>d.destroy()})}}
    if(s.day!==day){day=s.day;banner('Hari '+day,'fade')}
    if(s.money!==money){money=s.money;sfx.coin()}
    const l=lvl(s.xp);if(l>level){level=l;banner('Naik level '+l,'banner');sfx.quest()}
    frames++;if((acc+=dt)>=1){meter.textContent=`${Math.round(frames/acc)} FPS`;frames=0;acc=0}
  }
  return{update,event};
}
