import {ikanLangka} from './pancing';
// Upgrade 5 Bagian 2: boncengan & servis, acara desa, sumur tua, dekor rumah
import Phaser from 'phaser';
import {tex,hero,dab} from './art';
import {dialog,isOpen,close} from './ui';
import {items} from './items';
import {play as sfx} from './audio';
import {festival} from './kalender';
import {storeSave,Save} from './save';
import {DPR} from './hd';
import {RX,RY,RW,RH} from './interior';
import type {Folk} from './npc';
const WELL=[2900,2500] as const,BENGKEL=[1280,2265] as const;
const PIECES:[number,number,string][]=[
 [1360,520,'Di balik peti warung: "Kakek Wiryo menyimpan tabungan desa saat paceklik."'],
 [3000,1390,'Terselip di dermaga kolam: "Ia tidak percaya pada lumbung. Air menjaga rahasia."'],
 [700,1060,'Terkubur di pematang: "Bunyi ember tengah malam hanya akal-akalannya."'],
 [900,2300,'Di arsip balai: "Galilah di sisi sumur tua. Bagikan dengan jujur."']];
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export function makeP9(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void,at:()=>{room:string;x:number;y:number},rebuild:()=>void){
  const q=s.p9,save=()=>storeSave(s),ui=document.getElementById('ui')!;
  const ok=(t:string):[string,()=>void]=>[t,()=>{}];
  const pay=(n:number)=>{s.money+=n;s.earned+=n;save()};
  const cost=(n:number)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;return true};
  // ---- kendaraan
  const ride=()=>s.p5.v[s.p5.ride];
  const spouse=()=>s.u2.wed?folk.list.find(n=>n.name===s.u2.love):undefined;
  const who=()=>q.pax==='pasangan'?!!spouse():q.pax==='anak'&&!!s.hidup.child&&s.day-s.hidup.born>=7;
  if(!sc.textures.exists('anak'))tex(sc,'anak',96,126,c=>hero(c,0,0,'#d8703a','#3a3f6a','',3),DPR);
  const pax=sc.add.image(0,0,'anak').setOrigin(.5,.91).setVisible(false);
  function vehicle(){
    const v=ride()??s.p5.v.find(v=>Math.hypot(v.x-s.x,v.y-s.y)<260);
    if(!v)return dialog('Kendaraan','Dekati atau naiki kendaraanmu dulu. Beli di Terminal.',[ok('Tutup')]);
    const w=Math.round(q.wear[v.k]??0),price=10000+w*500,near=Math.hypot(v.x-BENGKEL[0],v.y-BENGKEL[1])<300;
    const set=(p:string)=>()=>{q.pax=p;save();if(p&&!who())say(p==='anak'?'Anak harus berumur 7 hari.':'Belum menikah.')};
    dialog('Kendaraan',`${{sepeda:'Sepeda',motor:'Motor bebek',matic:'Motor matic',mobil:'Mobil'}[v.k]??v.k} · bensin ${Math.ceil(v.fuel)}% · aus ${w}%${w>=100?' (MOGOK)':w>=70?' (servis berkala jatuh tempo, melambat)':''} · servis terakhir ${s.usaha.servisHari[v.k]?'hari '+s.usaha.servisHari[v.k]:'belum pernah'} · boncengan: ${who()?q.pax:'tidak ada'}`,[
      ['Ajak pasangan',set('pasangan')],['Ajak anak',set('anak')],['Turunkan',set('')],
      ...(near&&v.k!=='sepeda'&&v.fuel<99?[[`Isi bensin penuh ${rp(Math.ceil(100-v.fuel)*200)}`,()=>{if(cost(Math.ceil(100-v.fuel)*200)){v.fuel=100;save();sfx('menang');say('Bensin penuh.')}}] as [string,()=>void]]:[]),
      ...(near&&v.k!=='sepeda'&&w>0?[[`Servis berkala ${rp(price)}`,()=>{if(cost(price)){q.wear[v.k]=0;s.usaha.servisHari[v.k]=s.day;save();sfx('menang');say('Servis berkala selesai, seperti baru.')}}] as [string,()=>void]]:[]),ok('Tutup')]);
  }
  // ---- acara: mini-game. Tiap lomba/wahana festival maksimal 1x sehari
  // (dihitung sejak mulai, keluar di tengah tetap terhitung) agar hadiah dan
  // pemulihan stamina bianglala tidak bisa diulang-ulang di hari yang sama.
  const sudahIkut=(name:string)=>q.fest[name]===s.day;
  function game(name:string,mode:'gantian'|'pas'|'cepat',prize:number){
    if(sudahIkut(name))return say(`${name} sudah diikuti hari ini. Coba lagi festival berikutnya.`);
    q.fest[name]=s.day;save();
    close();const d=document.createElement('div');d.className='panel';d.id='dlg';
    d.innerHTML=`<h3>${name}</h3><p>${{gantian:'Ketuk Kiri dan Kanan bergantian.',pas:'Ketuk saat penanda di zona hijau, 3 kali.',cepat:'Ketuk secepatnya.'}[mode]}</p><div style="position:relative;height:18px;background:#3a2410"><b style="position:absolute;height:100%;background:#4f9a4a;left:40%;width:${mode==='pas'?20:0}%"></b><i style="position:absolute;height:100%;width:6px;background:#ffd23f;left:0"></i></div><p class="t"></p>`;
    ui.append(d);const bar=d.querySelector('i')!,info=d.querySelector('.t')!,goal={gantian:30,pas:3,cepat:35}[mode];
    let n=0,last='',x=0,t0=performance.now(),done=false;
    const end=(win:boolean)=>{if(done)return;done=true;const first=win&&q.win[name]!==s.day;if(first){q.win[name]=s.day;pay(prize)}sfx(win?'menang':'mogok');dialog(name,win?`Menang!${first?' Hadiah '+rp(prize):' Hadiah sudah diambil hari ini.'}`:'Kalah. Coba lagi.',[ok('Tutup')])};
    const hit=(k:string)=>{sfx('ketuk');if(mode==='pas'){if(x>=40&&x<=60)n++;else n=Math.max(0,n-1)}else if(mode==='cepat'||k!==last)n++;last=k;if(n>=goal)end(true)};
    for(const k of mode==='gantian'?['Kiri','Kanan']:['Ketuk']){const b=document.createElement('button');b.className='btn';b.textContent=k;b.onpointerdown=()=>hit(k);d.append(b)}
    const b=document.createElement('button');b.className='btn';b.textContent='Keluar';b.onclick=()=>{done=true;d.remove()};d.append(b);
    const loop=()=>{if(done||!d.isConnected)return;const t=(performance.now()-t0)/1000;x=mode==='pas'?50-50*Math.cos(t*3):Math.min(100,n/goal*100);bar.style.left=x+'%';info.textContent=`${n}/${goal} · sisa ${Math.max(0,Math.ceil(15-t))} detik`;if(t>15)return end(false);requestAnimationFrame(loop)};loop();
  }
  function wheel(){
    if(sudahIkut('Bianglala'))return say('Bianglala sudah dinaiki hari ini. Coba lagi festival berikutnya.');
    if(!cost(5000))return;q.fest['Bianglala']=s.day;save();
    dialog('Bianglala',`<svg viewBox="-60 -60 120 120" width="150" height="150"><g><circle r="45" fill="none" stroke="#ffd23f" stroke-width="3"/>${[0,1,2,3,4,5].map(i=>`<path d="M0 0L${45*Math.cos(i*1.047)} ${45*Math.sin(i*1.047)}" stroke="#c99a58"/><circle cx="${45*Math.cos(i*1.047)}" cy="${45*Math.sin(i*1.047)}" r="8" fill="${['#d4503c','#5aa7c9','#4f9a4a'][i%3]}"/>`).join('')}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="8s" repeatCount="indefinite"/></g></svg><br>Lampu desa terlihat dari atas.`,[['Turun',()=>{s.stamina=100;save()}]]);
  }
  function events(){
    const f=festival(s.day),m=s.day%30,next=(d:number)=>(d-m+30)%30;
    const ikut=(n:string)=>sudahIkut(n)?' · sudah ikut hari ini':'';
    dialog('Festival',(f?`Hari ini: ${f}`:`Panen Raya ${next(10)} hari lagi · 17an ${next(17)} hari lagi · Pasar Malam ${next(25)} hari lagi`)+'<br>Tiap lomba dan wahana maksimal 1x sehari.',[
      ...(m===17?[[`Balap karung${ikut('Balap karung')}`,()=>game('Balap karung','gantian',40000)],[`Makan kerupuk${ikut('Makan kerupuk')}`,()=>game('Makan kerupuk','pas',30000)]] as [string,()=>void][]:[]),
      ...(m===25?[[`Bianglala Rp5.000${ikut('Bianglala')}`,wheel],[`Lempar gelang${ikut('Lempar gelang')}`,()=>game('Lempar gelang','pas',25000)]] as [string,()=>void][]:[]),
      ...(m===10?[[`Lomba panen${ikut('Lomba panen')}`,()=>game('Lomba panen','cepat',50000)]] as [string,()=>void][]:[]),ok('Tutup')]);
  }
  // ---- sumur tua
  const pieces=()=>PIECES.filter((_,i)=>q.map&1<<i).length;
  sc.add.circle(WELL[0],WELL[1],30,0x14262b).setStrokeStyle(12,0x6f6a5f).setDepth(WELL[1]);
  const story=()=>dialog('Sumur Tua',q.treasure?'Misteri selesai. Suara ember itu cara Kakek Wiryo menjauhkan pencuri.':`Warga mendengar bunyi ember tiap malam. Peta sobek: ${pieces()}/4. Cari di warung, kolam, sawah, balai.<br><small>${PIECES.filter((_,i)=>q.map&1<<i).map(p=>p[2]).join('<br>')}</small>`,[ok('Tutup')]);
  // ---- rumah
  const spot=()=>{const p=at();if(p.y<RY+170){say('Berdiri lebih ke bawah.');return}return[Math.round(Phaser.Math.Clamp(p.x-RX,70,RW-70)),Math.round(Math.min(p.y-20,RY+RH-60)-RY)] as [number,number]};
  const put=(key:string)=>{const p=spot();if(!p)return;q.pos[key]=p;save();sfx('taruh');rebuild()};
  function house(){
    const fishes=Object.keys(s.inv).filter(k=>ikanLangka.includes(k)&&s.inv[k]>0);
    const buy=(k:string,price:number)=>()=>{const p=spot();if(!p||!cost(price))return;q.deco.push(k);q.pos['d'+(q.deco.length-1)]=p;save();sfx('taruh');rebuild()};
    // hapus dekor: konfirmasi dulu (tanpa pengembalian uang); posisi d<i> digeser
    // mengikuti indeks baru agar dekor lain tidak berpindah, ikan akuarium balik ke Tas.
    const del=(i:number)=>()=>{
      const k=q.deco[i];if(!k)return;
      const back=k==='akuarium'&&q.fish.length?` ${q.fish.length} ikan di dalamnya kembali ke Tas.`:'';
      dialog('Hapus dekor?',`Hapus ${k} ${i+1} dari rumah? Uang pembelian tidak kembali.${back}`,[
        ['Ya, hapus',()=>{
          if(k==='akuarium'){for(const f of q.fish)s.inv[f]=(s.inv[f]??0)+1;q.fish=[]}
          q.deco.splice(i,1);
          for(let j=i;j<q.deco.length;j++){const p=q.pos['d'+(j+1)];if(p)q.pos['d'+j]=p;else delete q.pos['d'+j]}
          delete q.pos['d'+q.deco.length];
          save();sfx('ketuk');rebuild();say(`${k} ${i+1} dihapus dari rumah.`);
        }],['Batal',house]]);
    };
    dialog('Rumahku',`Barang ditaruh di atas posisimu. Akuarium: ${q.fish.map(k=>items[k].n).join(', ')||'kosong'}`,[
      ['Pindah kasur',()=>put('1')],['Pindah meja',()=>put('2')],['Pindah lemari',()=>put('5')],
      ...(q.deco.length<6?[['Tanaman Rp15.000',buy('pot',15000)]] as [string,()=>void][]:[]),
      ...(q.deco.includes('akuarium')?fishes.map((k):[string,()=>void]=>[`Masukkan ${items[k].n}`,()=>{if(q.fish.length>=4)return say('Akuarium penuh.');if(!--s.inv[k])delete s.inv[k];q.fish.push(k);save();sfx('air');rebuild()}]):[['Akuarium Rp120.000',buy('akuarium',120000)] as [string,()=>void]]),
      ...q.deco.flatMap((k,i):[string,()=>void][]=>[[`Pindah ${k} ${i+1}`,()=>put('d'+i)],[`Hapus ${k} ${i+1}`,del(i)]]),ok('Tutup')]);
  }
  // ---- tombol
  const nav=document.createElement('button');nav.className='btn';nav.textContent='Jelajah';
  nav.onclick=()=>{if(!isOpen())dialog('Jelajah','Pilih',[['Kendaraan',vehicle],['Festival',events],['Sumur tua',story],...(at().room==='rumah'?[['Atur rumah',house] as [string,()=>void]]:[]),ok('Tutup')])};
  document.getElementById('p4nav')!.append(nav);
  const act=document.createElement('button');act.className='btn';act.id='act9';act.hidden=true;ui.append(act);
  if(!sc.textures.exists('ikan9'))tex(sc,'ikan9',20,10,c=>{dab(c,8,5,8,4,'#ffffff');dab(c,17,5,3,4,'#ffffff')});
  const swim:Phaser.GameObjects.Image[]=[];
  let lx=s.x,ly=s.y,flip=false,warned=false,t=0;
  const update=(_:number,ms:number)=>{
    const v=ride(),p=at(),d=Math.hypot(s.x-lx,s.y-ly);
    if(Math.abs(s.x-lx)>.3)flip=s.x<lx;lx=s.x;ly=s.y;
    if(v&&v.k!=='sepeda'&&d<50)q.wear[v.k]=Math.min(100,(q.wear[v.k]??0)+d/1000);
    const stall=!!v&&v.k!=='sepeda'&&(v.fuel<=0||(q.wear[v.k]??0)>=100);
    if(stall&&!warned){sfx('mogok');say(v!.fuel<=0?'Bensin habis, motor mogok. Dorong ke Bengkel.':'Mesin mogok. Servis di Bengkel.')}warned=stall;
    const sit=!!v&&v.k!=='mobil'&&!p.room&&who();pax.setVisible(sit);
    if(sit){const n=spouse();pax.setTexture(q.pax==='anak'?'anak':folk.key(n!,0,0)).setScale((q.pax==='anak'?.7:.9)/DPR).setPosition(s.x+(flip?22:-22),s.y-26).setDepth(s.y-1)}
    // ikan di akuarium
    const a=p.room==='rumah'?q.deco.indexOf('akuarium'):-1,pos=q.pos['d'+a];t+=ms/1000;
    for(let i=0;i<Math.max(swim.length,q.fish.length);i++){const f=swim[i]??=sc.add.image(0,0,'ikan9').setTint(i<q.fish.length&&q.fish[i]==='arwana'?0xff6a50:0xffd060);
      f.setVisible(a>=0&&!!pos&&i<q.fish.length);if(pos){const w=Math.sin(t*(.7+i*.2)+i);f.setPosition(RX+pos[0]+w*30,RY+pos[1]-52+i*7).setFlipX(Math.cos(t*(.7+i*.2)+i)>0).setDepth(RY+pos[1]+1)}}
    // tombol konteks sumur dan peta
    const near=(x:number,y:number,r:number)=>!p.room&&Math.hypot(s.x-x,s.y-y)<r;
    const i=PIECES.findIndex((c,i)=>!(q.map&1<<i)&&near(c[0],c[1],110));
    const dig=!q.treasure&&pieces()===4&&near(WELL[0],WELL[1],110);
    act.hidden=isOpen()||!(i>=0||dig||near(WELL[0],WELL[1],90));
    act.textContent=i>=0?'Sobekan peta !':dig?'Gali harta':'Sumur tua';
    act.onclick=()=>{if(isOpen())return;if(i>=0){q.map|=1<<i;save();sfx('peta');dialog('Sobekan Peta',`${PIECES[i][2]}<br>${pieces()}/4`,[ok('Simpan')])}
      else if(dig){q.treasure=1;pay(250000);s.inv.emas=(s.inv.emas??0)+2;save();sfx('menang');dialog('Harta Karun',`Peti Kakek Wiryo: ${rp(250000)} dan 2 bijih emas.`,[ok('Ambil')])}else story()};
  };
  sc.events.on('update',update);sc.events.once('shutdown',()=>{sc.events.off('update',update);act.remove()});
}
