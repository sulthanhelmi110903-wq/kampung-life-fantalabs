// Upgrade 5 Bagian 1: desa hidup, dampak cuaca, ekonomi, keluarga, peliharaan
import Phaser from 'phaser';
import {tex,hero,dab} from './art';
import {dialog,isOpen} from './ui';
import {riverX} from './world';
import {fish,items} from './items';
import {festival,rainy} from './kalender';
import {sfx} from './audio';
import {u4of} from './u4';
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
  const h=s.hidup,g=sc.add.graphics().setDepth(4978),flood=sc.add.graphics().setDepth(1).setData('nocull',1);
  for(let y=0;y<3600;y+=30)if((y<810||y>960)&&(y<2860||y>3010))flood.fillStyle(0x9a6b35,.88).fillRect(riverX(y+15)-145,y,290,31);
  flood.setVisible(false);
  const foam=sc.add.graphics().setDepth(1).setData('nocull',1),alarm=document.createElement('div');alarm.id='banjir';alarm.textContent='AWAS BANJIR! Jauhi tepi sungai';alarm.hidden=true;document.getElementById('ui')!.append(alarm);sc.events.once('shutdown',()=>alarm.remove());
  const dry=(y:number)=>(y>=800&&y<=970)||(y>=2850&&y<=3020);
  function drawFlood(){
    const v=sc.cameras.main.worldView,t=sc.time.now/1000;foam.clear();
    for(let y=Math.floor(v.y/24)*24;y<v.bottom+24;y+=24){if(dry(y))continue;const x=riverX(y),o=Math.sin(t*3+y/40)*8;
      foam.fillStyle(0xf3e6c4,.95);for(const d of[-145,145])foam.fillEllipse(x+d+o*Math.sign(d),y,22,14);
      foam.lineStyle(3,0xe0c48a,.8);const f=(y*7+t*130)%220-110;foam.lineBetween(x+f,y,x+f+8,y+20)}
    for(let y=Math.floor((v.y-t*90)/170)*170+t*90;y<v.bottom+40;y+=170){if(dry(y))continue;const n=Math.round((y-t*90)/170),x=riverX(y)+((n*67)%160+160)%160-80;
      foam.fillStyle(0x4a2c14,1).fillRoundedRect(x,y,14,52,6);foam.fillStyle(0x4f8a2a,1).fillEllipse(x+16,y+14,18,9)}
  }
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
    if(!h.pet)return dialog('Peliharaan','Adopsi lewat tombol Adopsi di area Peternakan.',[['Kembali',open]]);
    dialog('Peliharaan',`${h.pet}, latihan ${h.skill}/5. Pada 5 ia ikut mancing: dekati sungai, 1 ikan per hari.`,[['Latih',()=>{if(h.train===s.day)return say('Sudah latihan hari ini.');if(s.stamina<10)return say('Stamina kurang.');s.stamina-=10;h.train=s.day;h.skill=Math.min(5,h.skill+1);say('Latihan selesai.')}],['Kembali',open]]);
  }
  function open(){const o=order(),has=s.inv[o.k]??0;
    dialog('Hidup Desa',`Pesanan kota hari ini: ${o.n} ${items[o.k].n}, bayar ${rp(o.pay)}${festival(s.day)?' (bonus festival)':''}. Punya ${has}.`,[
      ['Kirim pesanan',()=>{if(h.order===s.day)return say('Sudah dikirim hari ini.');if(has<o.n)return say('Barang kurang.');s.inv[o.k]=has-o.n;s.money+=o.pay;s.earned+=o.pay;h.order=s.day;sfx.coin();say('Pesanan terkirim.')}],['Keluarga',family],['Peliharaan',pets],['Tutup',()=>{}]])}
  const b=document.createElement('button');b.className='btn';b.id='hidup';b.textContent='Hidup';b.onclick=()=>{if(!isOpen())open()};document.getElementById('ui')!.append(b);
  return{tick(dt:number,hour:number,weather:number,dark:number,indoor:string){
    // satu sumber data: anak dari u3, peliharaan dari u4 (save lama digabung)
    const k1=(s as Save&{u3?:{kids?:{name:string;born:number}[]}}).u3?.kids?.[0];if(k1){h.child=k1.name;h.born=k1.born}
    const u=u4of(s);if(h.pet&&!u.pet)u.pet={k:h.pet,x:s.x-40,y:s.y,love:0,fed:0,hug:0};if(u.pet)h.pet=u.pet.k;
    if(Math.abs(dark-(sc.data.get('lampDark')??-1))>.01){sc.data.set('lampDark',dark);lamps.forEach((l,i)=>l.setAlpha(Phaser.Math.Clamp((dark-.15-(i%6)*.1)*4,0,1)))}
    if(hour>=5&&hour<7&&h.cock!==s.day){h.cock=s.day;crow()}
    if(weather===2||sc.data.get('payungOn')){g.clear();sc.data.set('payungOn',weather===2)}
    const payung=(s.inv.payung??0)>0&&!!s.payungPakai;
    // tanpa payung, hujan menguras stamina (berhenti di 20)
    if(weather===2&&!indoor&&!payung&&s.stamina>20)s.stamina=Math.max(20,s.stamina-4*dt);
    if(weather===2&&!indoor)for(const o of[...(payung?[me]:[]),...folk.list.flatMap(n=>n.img?.visible?[n.img]:[])]){const x=o.x,y=o.y-62;g.setDepth(4978).fillStyle(0xc62f2f).slice(x,y,22,Math.PI,0).fillPath();g.lineStyle(2,0x4b2f19).lineBetween(x,y,x,y+24)}
    floodT=weather===2&&rainy(s.day)?floodT+dt:Math.max(0,floodT-dt*2);
    const wet=floodT>15;flood.setVisible(wet&&!indoor);foam.setVisible(wet&&!indoor);alarm.hidden=!wet||!!indoor;if(wet&&!indoor&&(sc.data.get('floodT')??0)<sc.time.now){sc.data.set('floodT',sc.time.now+66);drawFlood()}
    if((warnT-=dt)<0&&wet&&!indoor&&Math.abs(s.x-riverX(s.y))<150){warnT=8;s.stamina=Math.max(0,s.stamina-8);say('Sungai banjir! Menjauh dari tepi.')}
    const home=indoor==='rumah';
    kid.setVisible(!!h.child&&age()>=7&&(home&&(hour<7||hour>=13)||indoor==='sekolah'&&hour>=7&&hour<13));
    if(kid.visible)kid.setPosition(180,me.y<3600?me.y:me.y-20).setDepth(kid.y).setScale(.72/DPR);
    pet.setVisible(!!h.pet&&!!indoor); // di luar rumah, sprite u4 yang dipakai
    if(!h.pet)return;
    pet.setTexture('pet'+h.pet);const sleep=home&&(hour>=20||hour<6),d=Math.hypot(me.x-pet.x,me.y-pet.y);
    if(d>400)pet.setPosition(me.x-55,me.y);else if(!sleep&&d>55){const k=Math.min(1,dt*3);pet.x+=(me.x-pet.x)*k;pet.y+=(me.y-pet.y)*k}
    pet.setAngle(sleep?90:0).setScale((sleep?.9:1)/DPR).setDepth(pet.y);
    if(h.skill>=5&&!indoor&&!wet&&h.fishDay!==s.day&&Math.abs(s.x-riverX(s.y))<170){h.fishDay=s.day;const k=fish[s.day%3];s.inv[k]=(s.inv[k]??0)+1;say(`Peliharaanmu membantu: dapat ${items[k].n}.`)}
  }};
}
