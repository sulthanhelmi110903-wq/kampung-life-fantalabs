import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import {tex,soft,material,facet,roofTiles,dab,hero} from './art';
import {DPR} from './hd';
import type {Rect} from './world';
import {panelKaryawan,asistenAda} from './karyawan';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Usaha baru 1.32.0: bengkel las, salon, laundry — deret selatan jalan utama,
// tiap bangunan ada jalur jalan ke jalan utama, tabrakan persis visual,
// pembukuan terpisah per usaha (pendapatan/modal/gaji/laba).
type K='las'|'salon'|'laundry';
// 1.42: semua usaha sampai level 5. harga=[bangun,ke Lv2,ke Lv3,ke Lv4,ke Lv5],
// tiap upgrade ~1,43-1,47x upgrade sebelumnya. Manfaat MENURUN (diminishing):
// faktor pelanggan per level dan premium harga jasa kumulatif di bawah, jadi
// level tinggi tetap untung tetapi tidak meledakkan ekonomi jangka panjang.
export const FAKTOR_PELANGGAN=[1,1,1.22,1.4,1.55,1.68]; // indeks=level
export const PREMIUM_JASA=[0,0,.10,.18,.24,.29]; // indeks=level, kumulatif
interface Def{k:K;n:string;x:number;y:number;harga:[number,number,number,number,number];warna:string;atap:string;jasa:[string,number][];desc:string}
export const USAHA4:Def[]=[
 {k:'las',n:'Bengkel Las',x:750,y:3260,harga:[1400000,2200000,3200000,4600000,6700000],warna:'#d8d0c0',atap:'#5a5f6a',desc:'Las pagar, teralis, kanopi, dan perbaikan alat tani warga.',
  jasa:[['Las pagar',85000],['Las teralis jendela',120000],['Las kanopi',180000],['Perbaiki alat tani',60000]]},
 {k:'salon',n:'Salon Kecantikan',x:1100,y:3260,harga:[1200000,1900000,2800000,4000000,5800000],warna:'#f0d8e8',atap:'#a03a6a',desc:'Potong rambut, creambath, smoothing, dan makeup hajatan.',
  jasa:[['Potong rambut',35000],['Creambath',75000],['Smoothing',200000],['Makeup hajatan',150000]]},
 {k:'laundry',n:'Laundry Kiloan',x:2450,y:3260,harga:[1000000,1600000,2300000,3300000,4800000],warna:'#d8ecf4',atap:'#2a7ac0',desc:'Cuci kiloan, karpet, setrika ekspres, dan cuci sepatu.',
  jasa:[['Cuci kiloan 5kg',25000],['Cuci karpet',90000],['Setrika ekspres',40000],['Cuci sepatu',50000]]},
];
export const USAHA4_SOLIDS=(u:Save['usaha']):Rect[]=>USAHA4.filter(d=>u[d.k]>0).map(d=>({x:d.x-124,y:d.y-196,w:248,h:190}));
export function makeUsaha4(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const u=s.usaha,save=()=>storeSave(s);
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const advance=(min:number)=>{s.minutes+=min;while(s.minutes>=1440){s.minutes-=1440;s.day++}};
  const F=(d:Def)=>({lvl:u[d.k],kar:u[`${d.k}Kar` as const],pend:u[`${d.k}Pendapatan` as const],modal:u[`${d.k}Modal` as const],gaji:u[`${d.k}Gaji` as const]});
  const spend=(d:Def,n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u[`${d.k}Modal` as const]+=n;log(`${why} -${rp(n)}`);return true};
  const earn=(d:Def,n:number,why:string)=>{s.money+=n;s.earned+=n;u[`${d.k}Pendapatan` as const]+=n;log(`${why} +${rp(n)}`)};
  const papan=(x:number,y:number,t:string)=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  // jalur jalan tiap bangunan ke jalan utama (y2950): tanah padat + tepi batu + pijakan
  for(const d of USAHA4){const jalan=sc.add.graphics().setDepth(2); // per bangunan: culling 1.40
    jalan.fillStyle(0xb08a54).fillRect(d.x-34,2990,68,d.y-2990);
    jalan.fillStyle(0x9a7a44);for(let y=3010;y<d.y-10;y+=44)jalan.fillEllipse(d.x,y,52,20,10);
    jalan.fillStyle(0x8d8779);for(let y=3000;y<d.y;y+=36){jalan.fillCircle(d.x-40,y,6);jalan.fillCircle(d.x+40,y+18,6)}
  }
  // ---- visual bangunan berlapis per usaha ----
  for(const d of USAHA4){
    tex(sc,'u4-'+d.k,280,230,c=>{
      soft(c,140,218,124,12);
      c.fillStyle=d.warna;c.fillRect(36,92,208,120);material(c,36,92,208,120,'bata');facet(c,36,92,208,120);
      c.fillStyle='#c9b088';c.fillRect(30,206,220,10); // fondasi
      roofTiles(c,18,44,244,58,d.atap);
      // jendela berkusen + kilau + gorden
      for(const x of[56,182]){c.fillStyle='#5b381c';c.fillRect(x-3,116,44,52);c.fillStyle='#bfe0ea';c.fillRect(x,119,38,46);
        c.fillStyle='#ffffff88';c.beginPath();c.moveTo(x+4,165);c.lineTo(x+20,119);c.lineTo(x+30,119);c.lineTo(x+14,165);c.closePath();c.fill();
        c.fillStyle=d.atap;c.fillRect(x,119,38,9);c.fillStyle='#5b381c';c.fillRect(x+17,119,3,46)}
      c.fillStyle='#6a4526';c.fillRect(118,152,44,60);material(c,118,152,44,60,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(154,184,3.5,0,7);c.fill();
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(52,66,176,32,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(56,70,168,24);
      c.fillStyle='#3d220d';c.font='bold 15px Verdana';c.textAlign='center';c.fillText(d.n.toUpperCase(),140,87,162);
      if(d.k==='las'){ // besi profil + tabung gas + percikan statis
        c.strokeStyle='#5a6068';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(48+i*10,212);c.lineTo(66+i*10,168);c.stroke()}
        c.fillStyle='#2a7ac0';c.beginPath();c.roundRect(216,168,20,44,8);c.fill();c.fillStyle='#1d5a8a';c.fillRect(222,158,8,12);
        c.fillStyle='#f0a13c';for(let i=0;i<8;i++)dab(c,196+((i*37)%44),150+((i*23)%30),3,1.6,'#ffd34d',.9);
      }else if(d.k==='salon'){ // gunting + kursi salon di etalase
        c.strokeStyle='#3d220d';c.lineWidth=4;c.beginPath();c.moveTo(228,150);c.lineTo(252,178);c.moveTo(252,150);c.lineTo(228,178);c.stroke();
        c.beginPath();c.arc(226,184,7,0,7);c.arc(254,184,7,0,7);c.stroke();
        c.fillStyle='#a03a6a';c.beginPath();c.roundRect(62,142,26,18,5);c.fill();c.fillRect(72,160,6,14);
        c.fillStyle='#f6e3b0';c.beginPath();c.arc(75,132,10,0,7);c.fill();c.fillStyle='#2a190b';c.beginPath();c.arc(75,127,10,Math.PI,0);c.fill();
      }else{ // mesin cuci + jemuran
        for(const x of[56,188]){c.fillStyle='#eef4f8';c.beginPath();c.roundRect(x,140,34,42,5);c.fill();c.strokeStyle='#8a94a0';c.lineWidth=2;c.stroke();
          c.fillStyle='#7ab8d4';c.beginPath();c.arc(x+17,164,11,0,7);c.fill();c.fillStyle='#ffffffaa';c.beginPath();c.arc(x+13,160,4,0,7);c.fill()}
        c.strokeStyle='#4d3a2a';c.lineWidth=2;c.beginPath();c.moveTo(36,104);c.lineTo(244,104);c.stroke();
        ['#2f6f8f','#d9a13b','#b8433a','#3a9a5a'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(150+i*22,106,16,24)});
      }
      if(u[d.k]>=2){c.fillStyle='#f0c430';c.font='bold 13px Verdana';c.textAlign='center';c.fillText('★'.repeat(u[d.k]-1)+' LEVEL '+u[d.k]+' '+'★'.repeat(u[d.k]-1),140,60)}
    });
    if(u[d.k])sc.add.image(d.x,d.y,'u4-'+d.k).setOrigin(.5,.95).setDepth(d.y);
    else{const g0=sc.add.graphics().setDepth(d.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(d.x+8,d.y+4,150,16,10);
      g0.fillStyle(0x9a7a44).fillEllipse(d.x,d.y-8,220,64,10);g0.fillStyle(0x6a4526);
      for(const dx of[-100,100])g0.fillRect(d.x+dx-3,d.y-58,6,58);
      g0.fillStyle(0xc6452e).fillTriangle(d.x-97,d.y-58,d.x-66,d.y-48,d.x-97,d.y-38)}
    papan(d.x,d.y+26,u[d.k]?`${d.n} ${s.name.replace(/[<&]/g,'')} · level ${u[d.k]}`:`LAHAN ${d.n.toUpperCase()} · tepi jalan utama`);
  }
  // karyawan tiap usaha: figur celemek warna usaha
  const staf:Phaser.GameObjects.Image[]=[];
  for(const d of USAHA4){
    tex(sc,'u4kar-'+d.k,96,126,c=>hero(c,0,0,d.atap,'#3a3f6a','',d.k==='salon'?2:0),DPR); // clone rig NPC Claude awal
    for(let i=0;i<u[`${d.k}Kar` as const];i++)
      staf.push(sc.add.image(d.x-70+i*70,d.y+52,'u4kar-'+d.k).setOrigin(.5,.91).setScale(1/DPR).setDepth(d.y+54).setData('by',d.y+52));
  }
  // percikan las hidup saat dekat (partikel ringan, hanya bengkel las dibangun)
  const percik=u.las?[0,1,2,3,4,5].map(i=>sc.add.circle(750+60,3260-70,2.5,0xffd34d,.9).setDepth(3262).setData('i',i)):[];
  // ---- panel ----
  const kapasitas=(d:Def)=>[0,4,6,7,8,9][Math.min(5,u[d.k])]+(asistenAda(s)?2:0); // kuota manual naik menurun, mentok
  const hargaJasa=(d:Def,harga:number)=>Math.round(harga*(1+PREMIUM_JASA[Math.min(5,u[d.k])])/500)*500;
  const manualHari=(d:Def)=>{const v=s.stock['u4'+d.k]??0;return Math.floor(v/100)===s.day?v%100:0};
  function panelUsaha(d:Def){
    const f=F(d);
    if(!f.lvl)return sheet(d.n,`${d.desc}<br>Bangun di tepi jalan utama selatan, jalur jalan ke pintu sudah tertata. Pelanggan datang sendiri; kamu juga bisa melayani manual. Pembukuan terpisah dari usaha lain.`,
      [{label:`Bangun ${d.n}<br>${rp(d.harga[0])}`,off:s.money<d.harga[0],fn:()=>{if(spend(d,d.harga[0],'Bangun '+d.n)){u[d.k]=1;s.p5.rep+=5;redo()}}}],
      [['Kembali',panel]]);
    const sisa=kapasitas(d)-manualHari(d),laba=f.pend-f.modal-f.gaji;
    sheet(d.n,
      `Level ${f.lvl}/5 · pelanggan x${FAKTOR_PELANGGAN[f.lvl].toLocaleString('id-ID')} · harga jasa +${Math.round(PREMIUM_JASA[f.lvl]*100)}% · asisten pribadi ${asistenAda(s)?'membantu semua usaha':'belum direkrut'} · layani manual sisa ${Math.max(0,sisa)}/${kapasitas(d)} hari ini<br>`+
      `<b>Pembukuan ${d.n.toLowerCase()}</b> — pendapatan ${rp(f.pend)} · modal ${rp(f.modal)} · gaji total ${rp(f.gaji)} · <b>laba ${rp(laba)}</b><br>`+
      `<small>Buka 07.00–20.00, pelanggan datang sendiri (lebih ramai bila level/karyawan naik). Melayani manual: stamina -10, waktu +1 jam.</small>`,
      d.jasa.map(([n,harga])=>{const bayar=hargaJasa(d,harga);return{label:`Layani: ${n}<br>${rp(bayar)}`,off:sisa<=0,fn:()=>{
        if(manualHari(d)>=kapasitas(d))return say('Kuota layani manual hari ini habis. Besok lagi.');
        if(s.stamina<10)return say('Stamina kurang untuk melayani.');
        s.stamina-=10;advance(60);s.stock['u4'+d.k]=s.day*100+manualHari(d)+1;
        earn(d,bayar,`${d.n}: ${n}`);s.xp+=8;save();say(`${n} selesai: +${rp(bayar)}.`);panelUsaha(d)}}}),
      [...(f.lvl<5?[[`Naikkan level ${f.lvl+1} ${rp(d.harga[f.lvl])} (pelanggan x${FAKTOR_PELANGGAN[f.lvl+1].toLocaleString('id-ID')}, harga jasa +${Math.round(PREMIUM_JASA[f.lvl+1]*100)}%)`,()=>{if(spend(d,d.harga[f.lvl],'Naikkan '+d.n)){u[d.k]=f.lvl+1;s.p5.rep+=f.lvl<3?3:2;redo()}}] as [string,()=>void]]:[]),
       ['Asisten pribadi',()=>panelKaryawan(sc,s,say,d.k,redo,()=>panelUsaha(d))],
       ['Kembali',panel]]);
  }
  function panel(){
    sheet('Usaha baru: las, salon, laundry',
      USAHA4.map(d=>{const f=F(d);return`${d.n}: ${f.lvl?`level ${f.lvl}/5 · asisten pribadi ${asistenAda(s)?'membantu':'belum ada'} · laba ${rp(f.pend-f.modal-f.gaji)}`:'belum dibangun'}`}).join('<br>')+
      `<br><small>Pembukuan tiap usaha terpisah; rincian gabungan di Usaha → Pembukuan keuangan.</small>`,[],
      USAHA4.map(d=>[d.n,()=>panelUsaha(d)] as [string,()=>void]));
  }
  // ---- tick: pelanggan otomatis + gaji pagi ----
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    const v=sc.cameras.main.worldView;
    staf.forEach((im,i)=>{if(Math.abs(im.x-v.centerX)<v.width)im.setY((im.getData('by') as number)+Math.sin(sc.time.now/420+i*1.8)*2)});
    if(percik.length&&Math.abs(750-v.centerX)<v.width)percik.forEach(p=>{const i=p.getData('i') as number,t=((sc.time.now/420)+i/6)%1;
      p.setPosition(810+Math.cos(i*2.4)*46*t,3190+Math.sin(i*2.4)*30*t+t*t*36).setAlpha(.95*(1-t))});
    if((clock+=dt)<1)return;clock=0;
    for(const d of USAHA4){
      if(!u[d.k])continue;
      const hariK=`${d.k}Hari` as const,lastK=`${d.k}Last` as const,karK=`${d.k}Kar` as const;
      if(!u[hariK]){u[hariK]=s.day;u[lastK]=now();continue}
      if(s.day-u[hariK]>60)u[hariK]=s.day-60;
      while(u[hariK]<s.day){u[hariK]++;save()}
      const h=s.minutes/60;
      if(h>=7&&h<20){
        const gap=Math.max(44,Math.round(85/FAKTOR_PELANGGAN[Math.min(5,u[d.k])])-(asistenAda(s)?8:0));
        for(let i=0;now()-u[lastK]>=gap;i++){
          if(i>=14){u[lastK]=now();break}
          u[lastK]+=gap;if(Math.random()>.82)continue;
          const[n,harga]=d.jasa[Math.floor(Math.random()*d.jasa.length)];
          const bayar=Math.round(harga*.85*(1+PREMIUM_JASA[Math.min(5,u[d.k])]));
          earn(d,bayar,`${d.n}: ${n}`);s.xp+=2;save();
          say(`Pelanggan ${d.n.toLowerCase()} (${n}): +${rp(bayar)}.`);
        }
      }else u[lastK]=now();
    }
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    for(const d of USAHA4)if(Math.hypot(x-d.x,y-d.y)<115)return{label:u[d.k]?d.n:'Bangun '+d.n.toLowerCase(),run:()=>panelUsaha(d)};
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    for(const d of USAHA4){m.fillStyle=u[d.k]?d.atap:'#9aa4ae';m.fillRect((d.x-ox)*k-3,(d.y-oy)*k-3,6,6)}
  }
  return{find,tick,mini,panel};
}
