import Phaser from 'phaser';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,house} from './art';
import {vehicle} from './props';
import {cry} from './audio';
import {Folk} from './npc';
import type {Rect} from './world';
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const LOT:Rect={x:2140,y:2080,w:480,h:680};
// nama, harga, kecepatan, bensin per 1000px, posisi roda dari titik kendaraan
const V:Record<string,{n:string;price:number;speed:number;use:number;w:[number,number][];r:number}>={
 sepeda:{n:'Sepeda',price:150000,speed:210,use:0,r:18,w:[[-28,-24],[28,-24]]},
 motor:{n:'Motor bebek',price:600000,speed:300,use:3,r:14,w:[[-28,-19],[30,-19]]},
 matic:{n:'Motor matic',price:900000,speed:330,use:3.5,r:14,w:[[-28,-19],[30,-19]]},
 mobil:{n:'Mobil',price:4000000,speed:370,use:6,r:13,w:[[-40,-16],[48,-16]]}};
const HOUSE=[['Rumah kayu',1200000],['Rumah tembok',2500000],['Rumah gedong',5000000]] as const;
const UPS:Record<string,[string,number]>={teras:['Teras',200000],dapur:['Dapur',300000],kamar:['Kamar tambahan',400000]};
const BUILD:Record<string,[string,number]>={ayam:['Kandang ayam (+4 hewan)',150000],sapi:['Kandang sapi (+4 hewan)',400000],kebun:['Petak tani (+8)',200000],pagar:['Pagar',50000],saung:['Saung',100000],sumur:['Sumur',150000],warung:['Warung sendiri',1200000]};
const ROOF=['#d0522a','#2f6a7a','#3f7a3a','#6a3f7a'],WALL=['#f2e2bd','#c99760','#c9d4d8','#e8b4a0'];
export const lotSolids=(s:Save):Rect[]=>[...(s.p5.house?[{x:2190,y:2150,w:200,h:90}]:[]),...(s.p5.b.includes('warung')?[{x:2410,y:2590,w:170,h:70}]:[])];
export function makeP5(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void,rest:()=>void,recipes:()=>void,sit:()=>void=rest){
  const q=s.p5,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const spend=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;log(`${why} -${rp(n)}`);return true};
  const redo=()=>{save();sc.scene.restart(s)};
  const rep=()=>q.rep+s.p4.main*10+s.p4.done;
  // bangunan
  const box=(x:number,y:number,w:number,h:number,c:number)=>sc.add.rectangle(x,y,w,h,c).setStrokeStyle(4,0x4d2f17).setDepth(y+h/2);
  const text=(x:number,y:number,t:string)=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  const who=s.name.replace(/[<&]/g,'');
  if(!q.land)text(2380,2110,'TANAH DIJUAL\n'+rp(500000));else text(2380,2095,'Tanah milik '+who);
  if(q.house){tex(sc,'myhouse',330,276,c=>house(c,WALL[q.wall],ROOF[q.roof],'RUMAH '+who.toUpperCase()));sc.add.image(2290,2240,'myhouse').setOrigin(.5,.94).setScale(.7+q.house*.12).setDepth(2240);
    if(q.up.includes('teras'))box(2290,2252,150,22,0xa57440);
    if(q.up.includes('dapur'))box(2170,2215,50,55,0xb9a067);
    if(q.up.includes('kamar'))box(2415,2215,55,60,0xc9d4d8)}
  if(q.b.includes('pagar'))sc.add.rectangle(LOT.x,LOT.y,LOT.w,LOT.h).setOrigin(0).setStrokeStyle(8,0x8a5a30).setDepth(2);
  if(q.b.includes('ayam')){box(2545,2340,120,80,0xc59a5c);text(2545,2340,'Kandang ayam')}
  if(q.b.includes('sapi')){box(2545,2450,120,80,0x9a7444);text(2545,2450,'Kandang sapi')}
  if(q.b.includes('saung')){sc.add.image(2220,2662,'saung').setOrigin(.5,.94).setDepth(2662);text(2220,2686,'Saungku')}
  if(q.b.includes('sumur')){sc.add.circle(2330,2630,26,0x264a52).setStrokeStyle(10,0x8d8779).setDepth(2600);text(2330,2675,'Sumur')}
  if(q.b.includes('warung')){tex(sc,'mywarung',385,322,c=>house(c,WALL[q.wall],ROOF[q.roof],'WARUNG '+who.toUpperCase()));sc.add.image(2495,2665,'mywarung').setOrigin(.5,.94).setScale(.55).setDepth(2660)}
  // panel
  function property(){
    const cells:{label:string;off?:boolean;fn:()=>void}[]=[];
    if(!q.land)cells.push({label:`Tanah kosong<br>${rp(500000)}`,fn:()=>{if(spend(500000,'Beli tanah')){q.land=1;q.rep+=5;redo()}}});
    const h=HOUSE[q.house];if(h)cells.push({label:`${q.house?'Naik ke':'Beli'} ${h[0]}<br>${rp(h[1])}`,fn:()=>{if(spend(h[1],h[0])){q.house++;q.rep+=10;redo()}}});
    if(q.house){for(const[k,[n,p]]of Object.entries(UPS))if(!q.up.includes(k))cells.push({label:`${n}<br>${rp(p)}`,fn:()=>{if(spend(p,n)){q.up.push(k);q.rep+=3;redo()}}});
      cells.push({label:`Cat atap<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat atap')){q.roof=(q.roof+1)%4;redo()}}},{label:`Cat dinding<br>${rp(50000)}`,fn:()=>{if(spend(50000,'Cat dinding')){q.wall=(q.wall+1)%4;redo()}}})}
    sheet('Properti',`Uang ${rp(s.money)} · ${q.house?HOUSE[q.house-1][0]:'belum punya rumah'}`,cells);
  }
  const build=()=>q.land?sheet('Bangun',`Uang ${rp(s.money)} · dibangun di tanahmu (Perkebunan, selatan)`,Object.entries(BUILD).map(([k,[n,p]])=>({label:`${n}<br>${q.b.includes(k)?'sudah ada':rp(p)}`,off:q.b.includes(k),fn:()=>{if(spend(p,'Bangun '+n)){q.b.push(k);s.xp+=30;q.rep+=3;redo()}}}))):sheet('Bangun','Beli tanah dulu lewat panel Properti.',[],[['Buka Properti',property]]);
  const price=(k:string)=>Math.round((items[k].sell??items[k].buy!)*1.3);
  function business(){
    if(!q.b.includes('warung'))return sheet('Bisnis','Bangun warung sendiri dulu.',[],[['Buka Bangun',build],['Keuangan',money]]);
    const keys=new Set([...Object.keys(s.inv),...Object.keys(q.shop)].filter(k=>items[k]&&(items[k].sell||items[k].food||items[k].water)));
    sheet('Warungku',`${q.open?'BUKA':'TUTUP'} · terjual ${q.sold} · pemasukan ${rp(q.income)} · reputasi ${rep()}<br>Ketuk barang untuk menitip 1 dari Tas. Buka 07.00-20.00.`,[...keys].map(k=>({k,label:`${items[k].n}<br>Tas ${has(k)} · warung ${q.shop[k]??0}<br>${rp(price(k))}`,off:!has(k),fn:()=>{if(--s.inv[k]<=0)delete s.inv[k];q.shop[k]=(q.shop[k]??0)+1;save();business()}})),
      [[q.open?'Tutup warung':'Buka warung',()=>{q.open=q.open?0:1;q.last=now();save();business()}],['Ambil semua stok',()=>{for(const[k,n]of Object.entries(q.shop))s.inv[k]=has(k)+n;q.shop={};save();business()}],['Keuangan',money]]);
  }
  const money=()=>sheet('Keuangan',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)}<br>Modal/pengeluaran ${rp(s.spent)} · Pemasukan ${rp(s.earned)} · Selisih ${rp(s.earned-s.spent)}<br>Level ${1+Math.floor(Math.sqrt(s.xp/50))} · XP ${s.xp} · Reputasi ${rep()}<br><small>${s.log.join('<br>')}</small>`,[]);
  const near=(x:number,y:number,a:number,b:number,r:number)=>Math.hypot(x-a,y-b)<r;
  const garage=()=>sheet('Garasi',q.v.length?'Kendaraan terparkir. Dekati lalu tekan Aksi untuk naik.':'Belum punya kendaraan. Beli di Terminal.',q.v.map(v=>{const m=V[v.k],at=near(v.x,v.y,1280,2265,280);return{label:`${m.n}<br>${m.use?'bensin '+Math.ceil(v.fuel)+'%':'tanpa bensin'}<br>${at&&m.use?'isi penuh':near(v.x,v.y,s.x,s.y,200)?'di dekatmu':'lihat titik biru di minimap'}`,fn:()=>{if(!(at&&m.use&&v.fuel<99))return say(!m.use?'Sepeda tidak perlu bensin.':v.fuel>=99?'Bensin masih penuh.':'Bawa ke dekat Bengkel untuk isi bensin.');const c=Math.ceil(100-v.fuel)*200;if(spend(c,'Bensin')){v.fuel=100;save();garage()}}}}));
  const dealer=()=>sheet('Dealer Terminal',`Uang ${rp(s.money)}`,Object.entries(V).map(([k,m])=>{const own=q.v.some(v=>v.k===k);return{label:`${m.n}<br>${own?'dimiliki':rp(m.price)}`,off:own,fn:()=>{if(spend(m.price,'Beli '+m.n)){q.v.push({k,x:900+q.v.length*100,y:2945,fuel:100});redo();}}}}));
  // kendaraan
  tex(sc,'spoke',40,40,c=>{c.strokeStyle='#222';c.lineWidth=3;c.beginPath();c.moveTo(4,20);c.lineTo(36,20);c.moveTo(20,4);c.lineTo(20,36);c.stroke()});
  const art=q.v.map(v=>{tex(sc,'v_'+v.k,200,104,c=>vehicle(c,v.k));return{img:sc.add.image(v.x,v.y,'v_'+v.k).setOrigin(.5,.94),w:V[v.k].w.map(()=>sc.add.image(0,0,'spoke').setScale(V[v.k].r/22)),flip:false,a:0}});
  const place=(i:number)=>{const v=q.v[i],o=art[i];o.img.setPosition(v.x,v.y).setDepth(v.y+1).setFlipX(o.flip);o.w.forEach((w,j)=>{const[dx,dy]=V[v.k].w[j];w.setPosition(v.x+(o.flip?-dx:dx),v.y+dy).setDepth(v.y+2).setRotation(o.a)})};
  art.forEach((_,i)=>place(i));
  const horn=document.createElement('button');horn.className='btn round';horn.id='horn';horn.textContent='Klakson';horn.style.cssText='right:24px;bottom:196px;display:none';horn.onclick=()=>cry(420);
  const nav=document.createElement('button');nav.className='btn';nav.textContent='Milik';
  nav.onclick=()=>{if(!document.getElementById('dlg'))sheet('Milikku','Pilih panel',[],[['Garasi',garage],['Properti',property],['Bangun',build],['Bisnis',business]])};
  document.getElementById('ui')!.append(horn);document.getElementById('p4nav')!.append(nav);
  function draw(dt:number,moving:boolean,ax:number,p:Phaser.GameObjects.Image,dust:Phaser.GameObjects.Particles.ParticleEmitter){
    const v=q.v[q.ride];horn.style.display=v?'':'none';p.setVisible(v?.k!=='mobil');if(!v)return;
    const o=art[q.ride],m=V[v.k];
    if(moving){const d=Math.hypot(s.x-v.x,s.y-v.y);v.fuel=Math.max(0,v.fuel-d*m.use/1000);if(Math.abs(ax)>.2)o.flip=ax<0;o.a+=(o.flip?-1:1)*d/m.r;if(Math.random()<dt*14)dust.emitParticleAt(s.x+(o.flip?40:-40),s.y-4)}
    v.x=s.x;v.y=s.y;place(q.ride);p.setPosition(s.x,s.y-26).setTexture(`p${o.flip?1:2}0`).setDepth(s.y).setAngle(0);
  }
  const speed=()=>{const v=q.v[q.ride];return !v?0:V[v.k].use&&(v.fuel<=0||(s.p9.wear[v.k]??0)>=100)?70:V[v.k].speed};
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(q.ride>=0)return{label:'Turun',run:()=>{q.ride=-1;horn.style.display='none';save()}};
    const i=q.v.findIndex(v=>near(x,y,v.x,v.y,60));
    if(i>=0)return{label:'Naik '+V[q.v[i].k].n,run:()=>{q.ride=i;s.x=q.v[i].x;s.y=q.v[i].y;save()}};
    if(near(x,y,1050,2830,90))return{label:'Dealer kendaraan',run:dealer};
    if(q.house&&near(x,y,2290,2270,75))return{label:'Rumahku',run:()=>sheet('Rumahku','Mau apa?',[],[['Istirahat',rest],...(q.up.includes('dapur')?[['Resep',recipes] as [string,()=>void]]:[]),...(q.up.includes('dapur')?[['Masak (sekali sehari)',()=>{if(q.cook===s.day)return say('Dapur sudah dipakai hari ini.');q.cook=s.day;s.food=Math.min(100,s.food+(q.up.includes('kamar')?70:50));save();say('Kenyang.')}] as [string,()=>void]]:[]),['Properti',property]])};
    if(q.b.includes('saung')&&near(x,y,2220,2640,90))return{label:'Saungku',run:sit};
    if(q.b.includes('sumur')&&near(x,y,2330,2640,60))return{label:'Sumur',run:()=>{s.can=10;s.water=Math.min(100,s.water+40);save();say('Minum dan isi penyiram.')}};
    if(q.b.includes('warung')&&near(x,y,2495,2680,90))return{label:'Warungku',run:business};
    if(near(x,y,2380,2130,70))return{label:q.land?'Kelola tanah':'Beli tanah',run:q.land?build:property};
  }
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    if((clock+=dt)<1)return;clock=0;
    if(!q.open){q.last=now();return}
    const gap=Math.max(12,30-rep()/5);
    for(let n=0;now()-q.last>=gap;n++){
      if(n>=30){q.last=now();break}
      q.last+=gap;const h=(q.last%1440)/60,keys=Object.keys(q.shop);
      if(h<7||h>=20||!keys.length||Math.random()>.7)continue;
      const k=keys[Math.floor(Math.random()*keys.length)],p=price(k);if(--q.shop[k]<=0)delete q.shop[k];
      s.money+=p;s.earned+=p;s.xp+=2;q.income+=p;if(++q.sold%5===0)q.rep++;log(`Warung: ${items[k].n} +${rp(p)}`);save();
      say(`${folk.list[Math.floor(Math.random()*folk.list.length)].name} membeli ${items[k].n}.`);
    }
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    m.fillStyle='#4fc3ff';for(const v of q.v)m.fillRect((v.x-ox)*k-3,(v.y-oy)*k-3,6,6);
    if(q.land){m.strokeStyle='#ff9d2e';m.lineWidth=2;m.strokeRect((LOT.x-ox)*k,(LOT.y-oy)*k,LOT.w*k,LOT.h*k);m.lineWidth=1}
  }
  return{find,draw,speed,tick,mini};
}
