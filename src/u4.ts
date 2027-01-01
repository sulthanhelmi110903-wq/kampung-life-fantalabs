import Phaser from 'phaser';
import {tex} from './art';
import {animal} from './props';
import {DPR} from './hd';
import {dialog,isOpen} from './ui';
import {Save,storeSave} from './save';

interface Pet{k:string;x:number;y:number;love:number;fed:number;hug:number;follow?:number}
interface U4{rep:number;tier:number;quests:number;sell:number;sells:number;day:number;done:boolean;seen:boolean;pet:Pet|null;log:string[]}
type Box=Save&{u4?:Partial<U4>;u3?:{done:string[]}};
const tiers:[number,string,number][]=[[0,'Warga Baru',0],[30,'Dikenal',25000],[80,'Dipercaya',60000],[150,'Teladan Desa',150000]];
const events=[
  {n:'Hujan berkah',t:'Semua petak yang sudah dicangkul tersiram.',at:null},
  {n:'Pasar ramai',t:'Harga jual naik 20% sepanjang hari.',at:null},
  {n:'Warga sakit',t:'Antar 1 nasi ke Permukiman.',at:[300,420]},
  {n:'Hewan lepas',t:'Ayam Pak Made lepas di dekat jalan Peternakan.',at:[1470,1960]},
] as const;
export const u4of=(s:Save):U4=>{const b=s as Box;
  const u:U4={rep:0,tier:0,quests:Array.isArray(b.u3?.done)?b.u3.done.length:0,sell:0,sells:0,day:0,done:false,seen:false,pet:null,log:[],...(b.u4&&typeof b.u4==='object'?b.u4:{})};
  u.rep=Number.isFinite(u.rep)?Math.max(0,u.rep):0;u.tier=[0,1,2,3].includes(u.tier)?u.tier:0;
  if(!Array.isArray(u.log))u.log=[];u.log=u.log.filter(x=>typeof x==='string').slice(0,6);
  if(u.pet&&(!['kucing','anjing'].includes(u.pet.k)||!Number.isFinite(u.pet.x)||!Number.isFinite(u.pet.y)))u.pet=null;
  b.u4=u;return u};
export const repName=(s:Save)=>tiers[u4of(s).tier][1];
export const marketBonus=(s:Save)=>s.day%4===1?1.2:1;
export function addRep(s:Save,n:number,why:string,say?:(t:string)=>void){
  const u=u4of(s);u.rep=Math.max(0,u.rep+n);u.log=[`H${s.day} ${why} ${n>0?'+':''}${n}`,...u.log].slice(0,6);
  while(u.tier<3&&u.rep>=tiers[u.tier+1][0]){u.tier++;s.money+=tiers[u.tier][2];s.earned+=tiers[u.tier][2];say?.(`Reputasi naik: ${tiers[u.tier][1]}. Hadiah Rp${tiers[u.tier][2].toLocaleString('id-ID')}.`)}
}
/** Jualan jujur: +1 per penjualan, paling banyak 5 sehari. */
export function sold(s:Save,say?:(t:string)=>void){const u=u4of(s);if(u.sell!==s.day){u.sell=s.day;u.sells=0}if(u.sells++<5)addRep(s,1,'Jualan jujur',say)}
export function repDialog(s:Save){const u=u4of(s),next=tiers[u.tier+1];
  dialog('Reputasi Desa',`<b>${tiers[u.tier][1]}</b>, ${u.rep} poin.${next?` Berikutnya ${next[1]} di ${next[0]}.`:''}<br><small>${u.log.join('<br>')}</small>`,[['Tutup',()=>{}]])}

export function makeU4(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const u=u4of(s),ui=document.getElementById('ui')!;
  const mk=(id:string)=>{const b=document.createElement('button');b.className='btn';b.id=id;b.hidden=true;ui.append(b);return b};
  const evb=mk('evb'),petb=mk('petb');
  for(const k of['ayam','kucing','anjing'])tex(sc,'u4'+k,96,80,c=>animal(c,k,0),DPR);
  const hen=sc.add.image(0,0,'u4ayam').setOrigin(.5,.9).setScale(1/DPR).setData('nocull',1).setVisible(false);
  let img:Phaser.GameObjects.Image|undefined;
  const near=(x:number,y:number,r=90)=>Math.hypot(s.x-x,s.y-y)<r;
  const finish=(rep:number,pay:number)=>{const e=events[s.day%4];u.done=true;s.money+=pay;s.earned+=pay;addRep(s,rep,e.n,say);say(`${e.n} selesai. Rp${pay.toLocaleString('id-ID')}, reputasi +${rep}.`);storeSave(s)};
  const event=()=>{const i=s.day%4,e=events[i];u.seen=true;
    const can=!u.done&&!!e.at&&near(e.at[0],e.at[1]);
    dialog(e.n,e.t+(u.done?'<br>Sudah selesai.':''),[
      ...(can?[[i===2?'Serahkan nasi':'Tangkap',()=>{if(i===2){if(!s.inv.nasi)return say('Perlu 1 nasi.');if(!--s.inv.nasi)delete s.inv.nasi;finish(10,15000)}else finish(8,12000)}] as [string,()=>void]]:[]),
      ['Tutup',()=>{}]])};
  const adopt=()=>dialog('Adopsi Peliharaan','Pilih teman yang akan mengikutimu.',[
    ...([['kucing',30000],['anjing',45000]] as const).map(([k,c]):[string,()=>void]=>[`${k} Rp${c.toLocaleString('id-ID')}`,()=>{if(s.money<c)return say('Uang belum cukup.');s.money-=c;s.spent+=c;u.pet={k,x:s.x-40,y:s.y,love:0,fed:0,hug:0,follow:1};storeSave(s);say('Selamat, '+k+' ikut denganmu.')}]),['Nanti',()=>{}]]);
  const care=(p:Pet)=>{const jauh=Math.round(Math.hypot(s.x-p.x,s.y-p.y)/10),ikut=p.follow!==0;
    dialog(p.k==='kucing'?'Kucing peliharaan':'Anjing peliharaan',`Sayang <b>${p.love}</b> · latihan <b>${s.hidup.skill}/5</b><br>Makan hari ini: <b>${p.fed===s.day?'sudah':'belum'}</b> · Dielus: <b>${p.hug===s.day?'sudah':'belum'}</b><br>Mode: <b>${ikut?'Ikut pemilik':'Tunggu di tempat'}</b> · jarak sekitar <b>${jauh} m</b>${s.hidup.skill>=5?'<br>Latihan penuh: membantu mancing 1 ikan/hari dekat sungai.':''}`,[
    [ikut?'Tunggu di sini':'Ikut pemilik',()=>{p.follow=ikut?0:1;storeSave(s);say(ikut?p.k+' menunggu di sini.':p.k+' ikut denganmu.');care(p)}],
    ['Panggil ke sini',()=>{p.x=s.x-45;p.y=s.y+10;storeSave(s);say(p.k+' datang menghampirimu.');care(p)}],
    ['Beri makan (1 nasi)',()=>{if(p.fed===s.day)return say('Sudah makan hari ini.');if(!s.inv.nasi)return say('Perlu 1 nasi.');if(!--s.inv.nasi)delete s.inv.nasi;p.fed=s.day;p.love+=5;storeSave(s);care(p)}],
    ['Elus',()=>{if(p.hug===s.day)return say('Sudah dielus hari ini.');p.hug=s.day;p.love++;storeSave(s);care(p)}],
    ['Latih',()=>{if(s.hidup.train===s.day)return say('Sudah latihan hari ini.');if(s.hidup.skill>=5)return say('Latihan sudah penuh.');if(s.stamina<10)return say('Stamina kurang.');s.stamina-=10;s.hidup.train=s.day;s.hidup.skill=Math.min(5,s.hidup.skill+1);p.love+=2;storeSave(s);say('Latihan selesai.');care(p)}],
    ['Tutup',()=>{}]])};
  const tick=()=>{
    // hari baru: acara berganti; acara yang sudah dilihat tetapi diabaikan menurunkan reputasi
    if(u.day!==s.day){if(u.seen&&!u.done&&events[u.day%4].at)addRep(s,-2,'Acara diabaikan');u.day=s.day;u.done=u.seen=false;
      const i=s.day%4;say('Acara hari ini: '+events[i].n);
      if(i===0){for(const p of s.plots??[])if(p.t)p.w=360;u.done=true}if(i===1)u.done=true}
    const q=(s as Box).u3?.done.length??0;if(q>u.quests){addRep(s,5*(q-u.quests),'Bantu warga',say);u.quests=q}
    const i=s.day%4;hen.setVisible(i===3&&!u.done).setPosition(1525,1965).setDepth(1965);
    evb.hidden=false;evb.textContent=u.done?'Harian':'Harian !';evb.onclick=()=>{if(!isOpen())event()};
    const p=u.pet,farm=s.x>=1440&&s.x<1780&&s.y>=1800&&s.y<2520;
    petb.hidden=!!document.getElementById('ui')?.dataset.room;petb.textContent=p?p.k:'Hewan';petb.onclick=()=>{if(!isOpen())p?care(p):adopt()};
  };
  const follow=(_:number,ms:number)=>{const p=u.pet;if(!p)return;
    img??=sc.add.image(p.x,p.y,'u4'+p.k).setOrigin(.5,.9).setScale(.8/DPR);
    const dx=s.x-p.x,dy=s.y-p.y,d=Math.hypot(dx,dy);
    if(p.follow===0){img.setVisible(!document.getElementById('ui')?.dataset.room).setPosition(p.x,p.y).setDepth(p.y);return}
    if(d>400){p.x=s.x-30;p.y=s.y}else if(d>55){const step=Math.min(d-55,(d>150?260:150)*ms/1000);p.x+=dx/d*step;p.y+=dy/d*step;img.setFlipX(dx<0)}
    img.setVisible(!document.getElementById('ui')?.dataset.room).setPosition(p.x,p.y).setDepth(p.y)};
  const t=sc.time.addEvent({delay:400,loop:true,callback:tick});sc.events.on('update',follow);
  sc.events.once('shutdown',()=>{t.remove();sc.events.off('update',follow);evb.remove();petb.remove()});
}
