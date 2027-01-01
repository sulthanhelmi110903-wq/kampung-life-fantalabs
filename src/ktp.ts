import Phaser from 'phaser';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import {tex,hero,BLINK,WORK} from './art';
import {DPR} from './hd';
import type {Nav,P} from './nav';
import {npcHouses} from './places';
import type {Folk} from './npc';
// KTP & KK + keluarga warga 1.37.0: pemain wajib daftar KTP di Balai Desa;
// bila berkeluarga (pasangan/anak) wajib punya KK dan memperbaruinya saat
// anak lahir. Warga NPC berkeluarga sungguhan: 14 KK (maks 3 orang/rumah),
// anak-anak NPC berjalan nyata rumah -> sekolah -> main -> ngaji -> pulang,
// pasangan warga menikah & bayi lahir bertahap tercatat di KK mereka.
// Semua aktivitas warga berjalan di dunia (lihat juga jadwal Folk di npc.ts:
// kerja, belanja pasar/Toko Serba Ada, ibadah, puskesmas/bank, mancing,
// olahraga, antre warung/pasar, pulang malam), bukan sekadar notif.
const ANAK:[string,number,string][]=[ // nama, indeks rumah, warna baju
 ['Dimas Kecil',0,'#d23b30'],['Salsa',1,'#e0a0b0'],['Raka',2,'#2f6f8f'],['Nabila',3,'#c98ac0'],
 ['Fikri',4,'#4f7d46'],['Alya',5,'#d9a13b'],['Bagas',6,'#3a6a9a'],['Zahra',7,'#a03a6a'],
 ['Ilham',8,'#2f8a6a'],['Kirana',9,'#e87a3a'],['Yusuf',10,'#5a6a3a'],['Tiara',11,'#7b4f9e'],
 ['Rafi',12,'#b5574a'],['Intan',13,'#4a9a8a']];
const PASANGAN_BARU:[string,string][]=[
 ['Mas Galih','Mbak Wulan'],['Mas Dedi','Mbak Rini'],['Bayu','Ayu'],['Agus','Siti'],['Fajar','Bu Dewi']];
export function makeKtp(sc:Phaser.Scene,s:Save,say:(t:string)=>void,folk:Folk,nav?:Nav,getPlayer:()=>{x:number;y:number}=()=>({x:s.x,y:s.y})){
  const u=s.usaha,save=()=>storeSave(s);
  if(!u.wargaHari){u.wargaHari=s.day;save()}
  const berkeluarga=()=>!!s.u2.wed||!!s.hidup.child;
  const anggota=()=>[s.name,...(s.u2.wed&&s.u2.love?[s.u2.love+' (pasangan)']:[]),
    ...(s.hidup.child?[s.hidup.child+' (anak)']:[])];
  const anakTercatat=()=>s.hidup.child?1:0;
  const nik=()=>{let h=0;for(const c of s.name)h=(h*31+c.charCodeAt(0))%100000000;
    return '3201'+String(100000000000+h).slice(0,12)};
  // keluarga NPC dari Folk: kelompok per rumah (KK), kepala = anggota pertama
  const keluarga=()=>{
    const map=new Map<string,string[]>();
    for(const n of folk.list){const a=map.get(n.home)??[];a.push(n.name.replace(/\s*\(.*\)/,''));map.set(n.home,a)}
    return[...map.entries()].sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));
  };
  function panel(){
    const tahapKtp=['belum daftar','surat pengantar RT/RW selesai','rekam foto & sidik jari selesai','KTP jadi'][u.ktp];
    const tahapKk=['belum punya KK','pengantar KK selesai','data keluarga diverifikasi','KK jadi'][u.kk];
    const perluUpdateKk=berkeluarga()&&u.kk>=3&&u.kkAnak<anakTercatat();
    sheet('KTP & KK Keluarga',
      `<b>KTP wajib</b> untuk semua warga dewasa. Statusmu: <b>${tahapKtp}</b>${u.ktp>=3?` · NIK ${nik()} · ${s.name}, Desa Sukamaju`:''}<br>`+
      (berkeluarga()
        ?`<b>KK wajib karena berkeluarga.</b> Status: <b>${tahapKk}</b> · anggota: ${anggota().join(', ')}${perluUpdateKk?'<br><b>Anakmu belum tercatat di KK — perbarui KK di Balai Desa.</b>':''}`
        :`Kamu belum berkeluarga. Nanti setelah menikah/punya anak, <b>KK wajib dibuat</b> dan diperbarui tiap anak lahir.`)+
      `<br><small>Pengurusan di Balai Desa, gratis. Tiap tahap +1 jam game. Warga NPC semua punya KTP & KK; anak-anak mereka sekolah, main, dan ngaji berjalan sungguhan.</small>`,
      [],
      [...(u.ktp<3?[[['Minta surat pengantar RT/RW','Rekam foto & sidik jari di Balai Desa','Ambil KTP jadi'][u.ktp],()=>{
          u.ktp++;s.minutes+=60;if(s.minutes>=1440){s.minutes-=1440;s.day++}save();
          say(u.ktp>=3?`KTP jadi! NIK ${nik()}, atas nama ${s.name}.`:'Tahap KTP selesai, lanjut tahap berikutnya di Balai Desa.');
          panel()}] as [string,()=>void]]:[]),
       ...(berkeluarga()&&u.ktp>=3&&u.kk<3?[[['Minta pengantar KK (berkeluarga wajib KK)','Verifikasi data pasangan & anak','Ambil KK jadi'][u.kk],()=>{
          u.kk++;s.minutes+=60;if(s.minutes>=1440){s.minutes-=1440;s.day++}
          if(u.kk>=3)u.kkAnak=anakTercatat();save();
          say(u.kk>=3?'KK jadi! Anggota keluarga: '+anggota().join(', ')+'.':'Tahap KK selesai.');
          panel()}] as [string,()=>void]]:[]),
       ...(berkeluarga()&&u.ktp<3?[['KK: buat KTP dulu, lalu KK wajib untuk keluarga',()=>say('Selesaikan KTP dulu, setelah itu KK wajib dibuat karena kamu berkeluarga.')]] as [string,()=>void][]:[]),
       ...(perluUpdateKk?[[`Perbarui KK: catat anak ${s.hidup.child}`,()=>{
          u.kkAnak=anakTercatat();s.minutes+=60;if(s.minutes>=1440){s.minutes-=1440;s.day++}save();
          say(`KK diperbarui, ${s.hidup.child} resmi tercatat sebagai anggota keluarga.`);panel()}] as [string,()=>void]]:[]),
       ['Data KK warga desa',panelWarga],
       ['Kembali',()=>{}]]);
  }
  function panelWarga(){
    const kk=keluarga();
    const baris=kk.map(([rumah,anggotaKk],i)=>{
      const anak=ANAK.filter(([,r])=>r===i).map(([n])=>n);
      return `KK ${i+1} — kepala ${anggotaKk[0]}: ${anggotaKk.join(', ')}${anak.length?' · anak: '+anak.join(', '):''}`;
    }).join('<br>');
    const nikah=PASANGAN_BARU.slice(0,u.npcNikah).map(([a,b])=>`${a} ♥ ${b}`).join(', ');
    sheet('Data KK Warga Desa',
      `${kk.length} KK terdaftar, semua warga dewasa punya KTP, maks 3 orang per rumah.<br>${baris}<br>`+
      `<small>Anak warga sekolah pagi, main sore, ngaji, lalu pulang — semua berjalan sungguhan di desa. `+
      `${u.npcNikah?`Pasangan baru menikah tercatat: ${nikah}. `:''}${u.npcLahir?`Bayi warga lahir & tercatat di KK: ${u.npcLahir}.`:''}</small>`,
      [],[['Kembali',panel]]);
  }
  // ---- anak NPC berjalan nyata: rumah -> sekolah -> pulang -> main -> ngaji -> rumah
  interface Anak{img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;x:number;y:number;nama:string;baju:string;hair:number;rumah:number;path:P[];goal:string;wait:number}
  const anakList:Anak[]=ANAK.map(([nama,rumah,baju],i)=>{
    const[hx,hy]=npcHouses[rumah];
    const a:Anak={img:undefined as never,label:undefined as never,x:hx+40,y:hy+30,nama,baju,hair:i%4,rumah,path:[],goal:'',wait:0};
    const k=`anaknpc_${baju}_${a.hair}_00`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,0,0,baju,'#3a3f6a','',a.hair),DPR);
    a.img=sc.add.image(a.x,a.y,k).setOrigin(.5,.91).setScale(.68/DPR).setDepth(a.y);
    a.label=sc.add.text(a.x,a.y-86,nama,{fontFamily:'Verdana',fontSize:'10px',color:'#ffedb8',backgroundColor:'#5a4a2a',padding:{x:4,y:1}}).setOrigin(.5).setDepth(a.y+40);
    return a;
  });
  const keyAnak=(a:Anak,dir:number,f:number)=>{const k=`anaknpc_${a.baju}_${a.hair}_${dir}${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,f,a.baju,'#3a3f6a','',a.hair),DPR);return k};
  function tujuanAnak(a:Anak,h:number):[string,P,string]{
    const[hx,hy]=npcHouses[a.rumah];
    if(h<6||h>=18)return['rumah',[hx+40,hy+30],'di rumah bersama keluarga'];
    if(h<12.5)return['sekolah',[330+(a.rumah%5)*44,2920+Math.floor(a.rumah/5)*30],'sekolah di SD Sukamaju'];
    if(h<13.5)return['pulang',[hx+40,hy+30],'pulang sekolah, makan siang'];
    if(h<16)return['main',[380+(a.rumah%6)*46,2280+Math.floor(a.rumah/6)*36],'main bersama teman di lapangan'];
    return['ngaji',[690+(a.rumah%5)*40,880],'ngaji di masjid'];
  }
  let clock=0;
  function tick(dt:number){
    const h=s.minutes/60,p=getPlayer();
    for(const a of anakList){if(!a.img.scene||!a.label.scene)continue;
      const[goal,to,label]=tujuanAnak(a,h);
      if(a.goal!==goal){a.goal=goal;
        const jauh=Math.hypot(a.x-p.x,a.y-p.y)>1100;
        if(jauh){[a.x,a.y]=to;a.path=[]} // jauh dari pemain: sudah sampai, tidak teleport terlihat
        else a.path=nav?nav.path([a.x,a.y],to):[to];
        a.label.setText(`${a.nama} · ${label}`)}
      let dir=0,f=0;
      if(a.path.length){
        while(a.path.length&&Math.hypot(a.path[0][0]-a.x,a.path[0][1]-a.y)<=5)a.path.shift();
        if(a.path.length){const[tx,ty]=a.path[0],dx=tx-a.x,dy=ty-a.y,dist=Math.hypot(dx,dy);
          const step=Math.min(dist,155*dt);a.x+=dx/dist*step;a.y+=dy/dist*step;
          dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);f=1+2*(Math.floor(sc.time.now/170+a.rumah)%4)}
      }else f=goal==='sekolah'||goal==='ngaji'
        ?(Math.floor(sc.time.now/900+a.rumah)%3===2?BLINK:WORK+(Math.floor(sc.time.now/450)%2))
        :(Math.floor(sc.time.now/2600+a.rumah)%5===4?BLINK:0);
      const seen=Math.hypot(a.x-p.x,a.y-p.y)<950;
      a.img.setVisible(seen);a.label.setVisible(seen);
      if(seen){const key=keyAnak(a,dir,f);
        if(a.img.texture.key!==key)a.img.setTexture(key);
        a.img.setPosition(a.x,a.y).setDepth(a.y);
        a.label.setPosition(a.x,a.y-86).setDepth(a.y+40)}
    }
    if((clock+=dt)<1)return;clock=0;
    // warga menikah & bayi lahir bertahap, tercatat di KK (cek harian)
    const siklus=Math.floor(Math.max(0,s.day-u.wargaHari)/10);
    if(siklus>u.npcNikah&&u.npcNikah<PASANGAN_BARU.length){
      const[a,b]=PASANGAN_BARU[u.npcNikah];u.npcNikah++;save();
      say(`${a} dan ${b} menikah! KK baru mereka tercatat di Balai Desa.`);
    }else if(siklus>u.npcLahir&&u.npcNikah>0&&u.npcLahir<10){
      u.npcLahir++;save();
      say('Bayi warga lahir dan langsung tercatat di KK keluarganya. Selamat!');
    }
    // pengingat wajib KK bila berkeluarga tapi belum punya / belum update
    if(berkeluarga()&&s.minutes>=480&&s.minutes<481){
      if(u.ktp<3)say('Pengingat: kamu berkeluarga — daftar KTP lalu wajib buat KK di Balai Desa.');
      else if(u.kk<3)say('Pengingat: kamu berkeluarga — KK wajib dibuat di Balai Desa.');
      else if(u.kkAnak<anakTercatat())say('Pengingat: anakmu belum tercatat di KK — perbarui KK di Balai Desa.');
    }
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(Math.hypot(x-900,y-2320)<110)return{label:'Balai Desa: KTP & KK',run:panel};
  }
  return{find,tick,panel};
}
