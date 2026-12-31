// Upgrade 5 Bagian 1: desa hidup, dampak cuaca, ekonomi, keluarga, peliharaan
import Phaser from 'phaser';
import {tex,hero,dab} from './art';
import {dialog,isOpen} from './ui';
import {riverX} from './world';
import {fish,items} from './items';
import {festival,rainy} from './kalender';
import {sfx} from './audio';
import {DPR} from './hd';
import type {Save} from './save';
import type {Folk} from './npc';
export const closed=(s:Save)=>(s.minutes>=1260||s.minutes<360)&&!festival(s.day);
export function drawWell(s:Save){ // kemarau: sumur terbatas 3 kali per hari
  if(rainy(s.day)){s.water=100;return 'Sumur penuh. Haus pulih.'}
  const h=s.hidup;if(h.well!==s.day){h.well=s.day;h.wells=0}
  if(h.wells>=3)return 'Sumur kering sampai besok (kemarau).';
  h.wells++;s.water=Math.min(100,s.water+40);return `Air sumur menipis: sisa timba ${3-h.wells}.`;
}
export function makeHidup(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void,me:Phaser.GameObjects.Image,lamps:Phaser.GameObjects.Image[],crow:()=>void){
  const h=s.hidup,g=sc.add.graphics().setDepth(4978),flood=sc.add.graphics().setDepth(1);
  for(let y=0;y<3600;y+=30)if((y<810||y>960)&&(y<2860||y>3010))flood.fillStyle(0x8a7350,.55).fillRect(riverX(y+15)-135,y,270,31);
  flood.setVisible(false);
  for(const k of['kucing','anjing'])if(!sc.textures.exists('pet'+k))tex(sc,'pet'+k,34,28,c=>{const a=k==='kucing'?'#d98a3d':'#8a5a35';
    dab(c,15,19,11,7,a);dab(c,25,12,7,6,a);dab(c,22,6,2.5,k==='kucing'?4:5,a);dab(c,29,6,2.5,4,a);dab(c,27,11,1.3,1.3,'#1b120a');dab(c,5,13,2.5,6,a);for(const x of[9,21])dab(c,x,25,2.5,3,a)},DPR);
  if(!sc.textures.exists('anak'))tex(sc,'anak',96,126,c=>hero(c,0,0,'#d8703a','#3a5a48','anak'),DPR);
  const pet=sc.add.image(me.x-55,me.y,'petkucing').setOrigin(.5,.9).setVisible(false),kid=sc.add.image(0,0,'anak').setOrigin(.5,.9).setVisible(false);
  let floodT=0,warnT=0;
  const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID'),age=()=>s.day-h.born,stage=()=>age()<7?'bayi':age()<14?'balita':'anak sekolah';
  const order=()=>{const k=['padi','cabai','tomat','singkong','jagung','telur'][s.day%6],n=3+s.day%4,pay=Math.round(n*(items[k].sell??1000)*(festival(s.day)?3:2));return{k,n,pay}};
  function photo(){const c=document.createElement('canvas');c.width=240;c.height=140;const x=c.getContext('2d')!;x.fillStyle='#ffe2a8';x.fillRect(0,0,240,140);
    [['#3f6fb0','#333',''],['#c0567a','#9a3f60','hijab'],['#d8703a','#3a5a48','anak']].forEach(([a,b,t],i)=>{const f=document.createElement('canvas');f.width=96;f.height=126;hero(f.getContext('2d')!,0,0,i?a:s.shirt,i?b:s.pants,t);x.drawImage(f,8+i*68,i===2?45:10,i===2?72:96,i===2?95:126)});return c.toDataURL()}
  function family(){
    const t=!s.u2.wed?'Belum menikah.':!h.child?'Anak lahir 5 hari game setelah menikah.':`${h.child}, ${age()} hari (${stage()}).<br>Foto ulang tahun: ${h.photos||'belum ada'}`;
    const due=!!h.child&&age()>0&&Math.floor(age()/10)>h.bday;
    dialog('Keluarga',t,[...(due?[['Ulang tahun + foto (Rp25.000)',()=>{if(s.money<25000)return say('Uang belum cukup.');s.money-=25000;s.spent+=25000;h.bday=Math.floor(age()/10);h.photos+=`hari ${s.day}; `;dialog('Foto Keluarga',`<img src="${photo()}" style="max-width:100%">`,[['Simpan',()=>{}]])}] as [string,()=>void]]:[]),['Kembali',open]]);
  }
  function pets(){
    if(!h.pet)return dialog('Peliharaan','Adopsi seharga Rp40.000.',[...['kucing','anjing'].map((k):[string,()=>void]=>[k,()=>{if(s.money<40000)return say('Uang belum cukup.');s.money-=40000;s.spent+=40000;h.pet=k;pet.setPosition(me.x-55,me.y);pets()}]),['Kembali',open]]);
    dialog('Peliharaan',`${h.pet}, latihan ${h.skill}/5. Pada 5 ia ikut mancing: dekati sungai, 1 ikan per hari.`,[['Latih',()=>{if(h.train===s.day)return say('Sudah latihan hari ini.');if(s.stamina<10)return say('Stamina kurang.');s.stamina-=10;h.train=s.day;h.skill=Math.min(5,h.skill+1);say('Latihan selesai.')}],['Kembali',open]]);
  }
  function open(){const o=order(),has=s.inv[o.k]??0;
    dialog('Hidup Desa',`Pesanan kota hari ini: ${o.n} ${items[o.k].n}, bayar ${rp(o.pay)}${festival(s.day)?' (bonus festival)':''}. Punya ${has}.`,[
      ['Kirim pesanan',()=>{if(h.order===s.day)return say('Sudah dikirim hari ini.');if(has<o.n)return say('Barang kurang.');s.inv[o.k]=has-o.n;s.money+=o.pay;s.earned+=o.pay;h.order=s.day;sfx.coin();say('Pesanan terkirim.')}],['Keluarga',family],['Peliharaan',pets],['Tutup',()=>{}]])}
  const b=document.createElement('button');b.className='btn';b.id='hidup';b.textContent='Hidup';b.onclick=()=>{if(!isOpen())open()};document.getElementById('ui')!.append(b);
  return{tick(dt:number,hour:number,weather:number,dark:number,indoor:string){
    if(s.u2.wed&&!h.child&&s.day-s.u2.wed>=5){h.child=s.day%2?'Sari':'Budi';h.born=s.day;say(`Anakmu, ${h.child}, telah lahir.`)}
    lamps.forEach((l,i)=>l.setAlpha(Phaser.Math.Clamp((dark-.15-(i%6)*.1)*4,0,1)));
    if(hour>=5&&hour<7&&h.cock!==s.day){h.cock=s.day;crow()}
    g.clear();
    if(weather===2&&!indoor)for(const o of[me,...folk.list.flatMap(n=>n.img?.visible?[n.img]:[])]){const x=o.x,y=o.y-62;g.setDepth(4978).fillStyle(0xc62f2f).slice(x,y,22,Math.PI,0).fillPath();g.lineStyle(2,0x4b2f19).lineBetween(x,y,x,y+24)}
    floodT=weather===2&&rainy(s.day)?floodT+dt:Math.max(0,floodT-dt*2);
    const wet=floodT>15;flood.setVisible(wet&&!indoor);
    if((warnT-=dt)<0&&wet&&!indoor&&Math.abs(s.x-riverX(s.y))<150){warnT=8;s.stamina=Math.max(0,s.stamina-8);say('Sungai banjir! Menjauh dari tepi.')}
    const home=indoor==='rumah';
    kid.setVisible(!!h.child&&age()>=7&&(home&&(hour<7||hour>=13)||indoor==='sekolah'&&hour>=7&&hour<13));
    if(kid.visible)kid.setPosition(180,me.y<3600?me.y:me.y-20).setDepth(kid.y).setScale(.72/DPR);
    pet.setVisible(!!h.pet);
    if(!h.pet)return;
    pet.setTexture('pet'+h.pet);const sleep=home&&(hour>=20||hour<6),d=Math.hypot(me.x-pet.x,me.y-pet.y);
    if(d>400)pet.setPosition(me.x-55,me.y);else if(!sleep&&d>55){const k=Math.min(1,dt*3);pet.x+=(me.x-pet.x)*k;pet.y+=(me.y-pet.y)*k}
    pet.setAngle(sleep?90:0).setScale((sleep?.9:1)/DPR).setDepth(pet.y);
    if(h.skill>=5&&!indoor&&!wet&&h.fishDay!==s.day&&Math.abs(s.x-riverX(s.y))<170){h.fishDay=s.day;const k=fish[s.day%3];s.inv[k]=(s.inv[k]??0)+1;say(`Peliharaanmu membantu: dapat ${items[k].n}.`)}
  }};
}
