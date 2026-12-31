import Phaser from 'phaser';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,dab,soft,hero,WALK,BLINK} from './art';
import {dialog} from './ui';
import type {Rect} from './world';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Ide 1 kota sebelah: distrik kota jalan kaki di timur peta desa (koordinat sendiri,
// save lama aman: posisi kota hanya valid bila usaha.kota=1, lihat parseSave).
export const KOTA={x:4200,y:400,w:1600,h:1000};
export const BUS_DESA={x:1050,y:2830},BUS_KOTA={x:4290,y:1120};
const TIKET=25000;
const LANGKA=['cokelat','parfum','jamtangan','sepatukota','kopikota','mainankota'];
const JABATAN:[string,number,number][]=[['Magang',60000,0],['Staf',100000,3],['Staf Senior',150000,8],['Supervisor',210000,15],['Manajer',300000,25]];
const NPCK:[string,string,string,string][]=[
 ['Bu Ratna (kasir mal)','#c6452e','#3a3f6a','Mal buka sampai jam 21.00. Barang langka cepat habis, stok berganti tiap hari.'],
 ['Pak Dimas (kantoran)','#2f5a8a','#2b2b33','Kantor menerima pekerja harian. Makin sering shift, jabatan dan gaji naik.'],
 ['Mbak Salsa (barista)','#7a4ac0','#3a2c4a','Kopi kota premium laris dijual lagi di desa, lho.'],
 ['Pak Haji Umar (sopir bus)','#2f8a4a','#4a3a26','Bus desa berangkat tiap jam, terakhir jam 20.00. Jangan ketinggalan.'],
 ['Mbak Tiara (mahasiswa)','#d84a7a','#5a3a6a','Taman kota enak buat istirahat, stamina cepat pulih.'],
 ['Pak Bimo (satpam hotel)','#3d67a8','#25365c','Hotel aman buat tidur kalau kemalaman di kota.'],
 ['Bu Wati (warteg)','#e08a2a','#6a3a22','Warteg saya murah meriah, kenyang sampai malam.'],
 ['Mas Fajar (ojek kota)','#4a9a3a','#2b2b33','Di kota semua serba cepat. Tapi desa tetap paling tenang.']];
export function makeKota(sc:Phaser.Scene,s:Save,say:(t:string)=>void,travel:(keKota:boolean)=>void){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const bayar=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u.kotaBiaya+=n;log(`${why} -${rp(n)}`);return true};
  const {x:CX,y:CY,w:CW,h:CH}=KOTA;
  // ---- tanah kota: aspal, trotoar, zebra cross, marka (texture mapping prosedural) ----
  tex(sc,'kota_ground',CW,CH,c=>{
    c.fillStyle='#7d8a72';c.fillRect(0,0,CW,CH);
    for(let i=0;i<2600;i++)dab(c,Math.random()*CW,Math.random()*CH,3+Math.random()*9,2+Math.random()*4,i%3?'#6d7d62':'#8d9a7e',.5);
    c.fillStyle='#9aa0a4';c.fillRect(0,520,CW,70);c.fillRect(0,700,CW,60); // trotoar
    for(let x=0;x<CW;x+=46){c.strokeStyle='#7d8388';c.lineWidth=2;c.strokeRect(x,520,46,70);c.strokeRect(x,700,46,60)}
    c.fillStyle='#3c4046';c.fillRect(0,590,CW,110); // jalan aspal
    for(let i=0;i<1800;i++)dab(c,Math.random()*CW,590+Math.random()*110,2+Math.random()*5,1+Math.random()*2,i%4?'#34383e':'#4a4f56',.6);
    c.fillStyle='#f4e9c8';for(let x=10;x<CW;x+=90)c.fillRect(x,642,48,6);
    for(let i=0;i<6;i++)c.fillRect(430+i*26,596,16,98); // zebra cross
    c.fillStyle='#8a9a7a';c.fillRect(0,760,CW,CH-760);
    c.fillStyle='#c9b896';c.fillRect(60,800,300,150); // plaza terminal
    c.fillStyle='#5f8a4a';c.beginPath();c.ellipse(1330,880,190,95,0,0,7);c.fill(); // taman
    c.fillStyle='#6cc8f5';c.beginPath();c.ellipse(1330,880,70,34,0,0,7);c.fill();
    c.strokeStyle='#e8dcc0';c.lineWidth=14;c.beginPath();c.ellipse(1330,880,150,72,0,0,7);c.stroke();
  });
  sc.add.image(CX,CY,'kota_ground').setOrigin(0).setDepth(-18);
  // ---- skyline jauh (parallax latar + sky dome fallback gradasi) ----
  tex(sc,'kota_skyline',CW,300,c=>{
    const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#b8d8ee');g.addColorStop(.7,'#d8e8dd');g.addColorStop(1,'#0000');
    c.fillStyle=g;c.fillRect(0,0,CW,300);
    let x=0;let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    while(x<CW){const w=70+rnd()*110,h=90+rnd()*170;c.fillStyle=['#8aa4b4','#7d97a8','#9ab0bc'][Math.floor(rnd()*3)];c.fillRect(x,300-h,w,h);
      c.fillStyle='#ffffff55';for(let wy=300-h+12;wy<286;wy+=20)for(let wx=x+8;wx<x+w-10;wx+=18)if(rnd()>.4)c.fillRect(wx,wy,9,12);
      x+=w+8}
  });
  sc.add.image(CX,CY+40,'kota_skyline').setOrigin(0).setDepth(-16).setAlpha(.9);
  // ---- gedung: fasad bertekstur, jendela, papan nama, AO kontak di alas (light baking fallback) ----
  const gedung=(key:string,w:number,h:number,wall:string,sign:string,signCol:string,glass=false)=>{
    tex(sc,key,w,h,c=>{
      soft(c,w/2,h-6,w*.52,12);
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,wall);g.addColorStop(1,'#00000038');c.fillStyle=wall;c.fillRect(8,34,w-16,h-40);c.fillStyle=g;c.fillRect(8,34,w-16,h-40);
      for(let i=0;i<w*h/900;i++)dab(c,12+Math.random()*(w-24),40+Math.random()*(h-60),4,2,'#ffffff',.08);
      c.fillStyle='#3a3f46';c.fillRect(0,26,w,14);
      for(let y=58;y<h-64;y+=44)for(let x=22;x<w-40;x+=42){
        c.fillStyle=glass?'#7fc4de':'#a9dcea';c.fillRect(x,y,30,32);
        c.fillStyle='#ffffff88';c.beginPath();c.moveTo(x+4,y+32);c.lineTo(x+16,y);c.lineTo(x+24,y);c.lineTo(x+12,y+32);c.fill();
        c.strokeStyle='#2f3a44';c.lineWidth=2;c.strokeRect(x,y,30,32);c.beginPath();c.moveTo(x+15,y);c.lineTo(x+15,y+32);c.stroke()}
      c.fillStyle=signCol;c.beginPath();c.roundRect(w/2-110,0,220,34,8);c.fill();
      c.fillStyle='#fff7e0';c.font='bold 19px Verdana';c.textAlign='center';c.fillText(sign,w/2,23,208);
      c.fillStyle='#2f3a44';c.fillRect(w/2-34,h-58,68,52);
      c.fillStyle='#9fe0f0';c.fillRect(w/2-28,h-52,24,44);c.fillRect(w/2+4,h-52,24,44);
      c.fillStyle='#00000030';c.fillRect(8,h-16,w-16,10);
    });
  };
  gedung('kota_mal',440,330,'#e8dcc8','MAL SUKAMAJU CITY','#c6452e',true);
  gedung('kota_kantor',320,380,'#b8c8d4','KANTOR PT MAJU','#2f5a8a',true);
  gedung('kota_hotel',280,300,'#e8c8a8','HOTEL ASRI','#7a4a8a');
  gedung('kota_warteg',240,190,'#f0e0b8','WARTEG BU WATI','#2f8a4a');
  gedung('kota_terminal',300,210,'#c8d4c0','TERMINAL KOTA','#3a6a4a');
  const B:[string,number,number][]=[['kota_terminal',4380,920],['kota_mal',4780,920],['kota_kantor',5240,920],['kota_hotel',5580,920],['kota_warteg',4480,1300]];
  for(const[k,x,y]of B)sc.add.image(x,y,k).setOrigin(.5,1).setDepth(y);
  // bus kota parkir di terminal + halte
  tex(sc,'kota_bus',230,110,c=>{
    soft(c,115,102,105,9);c.fillStyle='#2f8a6a';c.beginPath();c.roundRect(6,18,218,72,16);c.fill();
    c.fillStyle='#f4e9c8';c.fillRect(6,58,218,12);
    for(let x=18;x<200;x+=34){c.fillStyle='#a9dcea';c.fillRect(x,28,27,24);c.fillStyle='#ffffff77';c.fillRect(x+3,28,7,24)}
    c.fillStyle='#1d1b19';for(const x of[48,182]){c.beginPath();c.arc(x,92,17,0,7);c.fill();c.fillStyle='#8d9298';c.beginPath();c.arc(x,92,7,0,7);c.fill();c.fillStyle='#1d1b19'}
    c.fillStyle='#fff7e0';c.font='bold 15px Verdana';c.textAlign='center';c.fillText('BUS DESA - KOTA',115,52);
  });
  sc.add.image(4380,1010,'kota_bus').setOrigin(.5,1).setDepth(1010);
  // pohon kota (alpha cutout) + lampu jalan (glow malam)
  tex(sc,'kota_pohon',90,130,c=>{
    soft(c,45,122,34,7);c.fillStyle='#6a4a2c';c.fillRect(41,78,8,44);
    for(let i=0;i<46;i++){const a=Math.random()*6.3,r=Math.random()*36;dab(c,45+Math.cos(a)*r,48+Math.sin(a)*r*.8,11,8,['#3f7a2e','#4f9a3a','#2f6a26'][i%3],.95)}
  });
  const lamps:Phaser.GameObjects.Image[]=[];
  tex(sc,'kota_glow',150,150,c=>{const g=c.createRadialGradient(75,75,4,75,75,75);g.addColorStop(0,'#ffd27acc');g.addColorStop(1,'#ffd27a00');c.fillStyle=g;c.fillRect(0,0,150,150)});
  for(let x=CX+120;x<CX+CW-60;x+=260){
    sc.add.image(x,CY+540,'kota_pohon').setOrigin(.5,1).setDepth(CY+540);
    const g=sc.add.graphics().setDepth(CY+700);g.lineStyle(5,0x3a3f46);g.lineBetween(x+90,CY+700,x+90,CY+596);g.lineBetween(x+90,CY+596,x+118,CY+596);
    g.fillStyle(0xffe9a8).fillCircle(x+120,CY+600,7);
    lamps.push(sc.add.image(x+120,CY+602,'kota_glow').setDepth(5001).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0));
  }
  // lalu lintas: mobil/motor lewat di jalan (sprite animation gerak)
  const cars:Phaser.GameObjects.Image[]=[];
  const carCols=['#c6452e','#2f5a8a','#e8b63a','#7a4ac0','#3a9a6a'];
  carCols.forEach((col,i)=>{
    tex(sc,'kota_car'+i,120,56,c=>{
      soft(c,60,50,54,6);c.fillStyle=col;c.beginPath();c.roundRect(6,20,108,26,10);c.fill();
      c.beginPath();c.roundRect(28,4,58,24,9);c.fill();c.fillStyle='#a9dcea';c.fillRect(34,9,20,15);c.fillRect(58,9,20,15);
      c.fillStyle='#fff2b0';c.fillRect(108,30,7,7);c.fillStyle='#ff5a4d';c.fillRect(5,30,6,7);
      c.fillStyle='#1d1b19';for(const x of[30,90]){c.beginPath();c.arc(x,46,11,0,7);c.fill();c.fillStyle='#8d9298';c.beginPath();c.arc(x,46,4.5,0,7);c.fill();c.fillStyle='#1d1b19'}
    });
    const lane=i%2,im=sc.add.image(CX+((i*337)%CW),CY+(lane?662:612),'kota_car'+i).setOrigin(.5,1).setDepth(CY+(lane?672:622)).setFlipX(!lane);
    im.setData('v',(lane?1:-1)*(120+i*22));cars.push(im);
  });
  // NPC kota berjalan di trotoar (skeleton/sprite rig yang sama dengan warga desa)
  interface KN{img:Phaser.GameObjects.Image;x:number;y:number;dir:number;t:number;wait:number;tx:number;i:number}
  const knpcs:KN[]=[];
  NPCK.forEach(([name,shirt,pants],i)=>{
    for(let d=0;d<4;d++)for(let f=0;f<=WALK;f++)tex(sc,`kn${i}${d}${f}`,96,126,c=>hero(c,d,f,shirt,pants,'',i%4));
    tex(sc,`kn${i}0${BLINK}`,96,126,c=>hero(c,0,BLINK,shirt,pants,'',i%4));
    const y=CY+(i%2?735:555),x=CX+180+i*175;
    knpcs.push({img:sc.add.image(x,y,`kn${i}00`).setOrigin(.5,.91).setDepth(y),x,y,dir:i%2?1:2,t:Math.random()*9,wait:0,tx:x,i});
    void name;
  });
  // tint malam kota (color grade konsisten, tanpa MULTIPLY)
  const night=sc.add.rectangle(CX,CY,CW,CH,0x2c3a6e,0).setOrigin(0).setDepth(4950);
  const solids:Rect[]=[
    {x:4380-145,y:920-46,w:290,h:46},{x:4780-215,y:920-46,w:430,h:46},{x:5240-155,y:920-46,w:310,h:46},
    {x:5580-135,y:920-46,w:270,h:46},{x:4480-115,y:1300-40,w:230,h:40},
    {x:4380-110,y:1010-34,w:220,h:34}];
  const blocked=(x:number,y:number)=>x<CX+16||x>CX+CW-16||y<CY+120||y>CY+CH-8||solids.some(r=>x+13>r.x&&x-13<r.x+r.w&&y>r.y&&y-10<r.y+r.h);
  // ---- panel-panel kota ----
  const jam=()=>s.minutes/60;
  function busPanel(keKota:boolean){
    const h=jam(),buka=h>=6&&h<20;
    sheet(keKota?'Bus ke Kota Sebelah':'Bus pulang ke Desa',
      `Tiket ${rp(TIKET)} · perjalanan 1 jam · berangkat tiap jam 06.00–20.00.<br>${buka?'Bus siap berangkat.':'Bus terakhir sudah lewat, kembali besok pagi.'}<br>Uangmu ${rp(s.money)}.`,[],
      buka?[[`Naik bus ${rp(TIKET)}`,()=>{if(s.p5.ride>=0)return say('Turun dari kendaraan dulu.');if(!bayar(TIKET,keKota?'Tiket bus ke kota':'Tiket bus pulang'))return;
        s.minutes+=60;if(s.minutes>=1440){s.minutes-=1440;s.day++}travel(keKota)}]]:[]);
  }
  function malPanel(){
    if(jam()>=21||jam()<9)return sheet('Mal Sukamaju City','Mal buka pukul 09.00–21.00.',[],[]);
    if(u.kotaHari!==s.day){u.kotaHari=s.day;for(const k of LANGKA)s.stock['mal'+k]=2+((s.day*7+k.length)%3)}
    const cells=LANGKA.map(k=>{const left=s.stock['mal'+k]??0,price=items[k].buy!;
      return{k,label:`${items[k].n}<br>Beli ${rp(price)} · jual di desa ${rp(items[k].sell!)}<br>Stok ${left} · di Tas ${has(k)}`,off:!left||s.money<price,
        fn:()=>{if(!bayar(price,'Beli '+items[k].n))return;s.inv[k]=has(k)+1;s.stock['mal'+k]=left-1;save();malPanel()}}});
    sheet('Mal Sukamaju City',`Barang langka kota, stok berganti tiap hari. Jual lagi di Pasar Desa untuk untung.<br>Uang ${rp(s.money)}`,cells,
      [['Food court: makan kenyang Rp35.000',()=>{if(bayar(35000,'Food court mal')){s.food=100;s.water=100;s.stamina=Math.min(100,s.stamina+30);save();say('Kenyang dan segar.')}}],
       ['Bioskop Rp40.000',()=>{if(bayar(40000,'Bioskop')){s.minutes+=120;if(s.minutes>=1440){s.minutes-=1440;s.day++}s.stamina=100;s.hp=Math.min(100,s.hp+10);save();say('Film selesai, badan rileks.')}}]]);
  }
  const jabatan=()=>{let j=JABATAN[0];for(const x of JABATAN)if(u.kantorShift>=x[2])j=x;return j};
  function kantorPanel(){
    const[nama,gaji]=jabatan(),berikut=JABATAN.find(x=>u.kantorShift<x[2]);
    const sudah=u.kantorHari===s.day,buka=jam()>=7&&jam()<18;
    sheet('Kantor PT Maju',`Jabatanmu: <b>${nama}</b> · gaji per shift ${rp(gaji)} · total shift ${u.kantorShift}${berikut?`<br>Naik ke ${berikut[0]} setelah ${berikut[2]} shift (gaji ${rp(berikut[1])}).`:' · jabatan tertinggi.'}<br>Shift 4 jam, 3 tugas, sekali sehari, pukul 07.00–18.00.${sudah?'<br>Sudah shift hari ini, kembali besok.':''}`,[],
      buka&&!sudah?[['Mulai shift kerja',()=>tugas(0)]]:[]);
  }
  function tugas(i:number){
    const nama=['Mengetik laporan','Rapat tim','Mengarsip berkas'];
    if(i>=3){const[namaJ,gaji]=jabatan();u.kantorShift++;u.kantorHari=s.day;
      s.money+=gaji;s.earned+=gaji;u.kotaGaji+=gaji;s.xp+=20;log(`Gaji kantor ${namaJ} +${rp(gaji)}`);save();
      const naik=JABATAN.find(x=>u.kantorShift===x[2]);
      return say(`Shift selesai. Gaji ${namaJ} +${rp(gaji)}.${naik?` Selamat, naik jabatan jadi ${naik[0]}!`:''}`)}
    sheet('Shift kantor',`Tugas ${i+1}/3: ${nama[i]}. Butuh stamina 12, waktu 1 jam 20 menit.`,[],
      [[nama[i],()=>{if(s.stamina<12)return say('Stamina kurang. Makan dulu di warteg/food court.');
        s.stamina-=12;s.minutes+=80;if(s.minutes>=1440){s.minutes-=1440;s.day++}save();tugas(i+1)}]]);
  }
  function hotelPanel(){
    sheet('Hotel Asri','Kamar bersih Rp75.000/malam, tidur sampai pukul 06.00, badan pulih penuh.',[],
      [['Tidur di hotel Rp75.000',()=>{if(!bayar(75000,'Hotel Asri'))return;
        const min=(1440-s.minutes+360)%1440||1440;if(s.minutes+min>=1440)s.day++;s.minutes=360;
        s.hp=s.stamina=100;s.food=Math.max(10,s.food-15);s.water=Math.max(10,s.water-20);save();say('Bangun pagi di hotel. Badan segar.')}]]);
  }
  function wartegPanel(){
    sheet('Warteg Bu Wati','Makan kenyang Rp15.000, es teh Rp5.000.',[],
      [['Makan kenyang Rp15.000',()=>{if(bayar(15000,'Warteg')){s.food=100;s.stamina=Math.min(100,s.stamina+20);save();say('Kenyang!')}}],
       ['Es teh Rp5.000',()=>{if(bayar(5000,'Es teh warteg')){s.water=100;save();say('Segar.')}}]]);
  }
  function talkKota(i:number){
    const[name,,,line]=NPCK[i];
    if(s.talked[name]!==s.day){s.talked[name]=s.day;s.rel[name]=Math.min(100,(s.rel[name]??0)+5)}
    dialog(name,`${line}<br><small>Relasi ${s.rel[name]??0}/100</small>`,[['Sampai jumpa',()=>{}]]);
  }
  const hotspots:[number,number,string,()=>void][]=[
    [4380,960,'Terminal Kota: bus pulang',()=>busPanel(false)],
    [4780,960,'Mal Sukamaju City',malPanel],
    [5240,960,'Kantor PT Maju',kantorPanel],
    [5580,960,'Hotel Asri',hotelPanel],
    [4480,1330,'Warteg Bu Wati',wartegPanel],
    [5530,1280,'Taman Kota: istirahat',()=>{s.stamina=Math.min(100,s.stamina+40);save();say('Duduk di taman kota, stamina pulih.')}],
  ];
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(!u.kota){if(Math.hypot(x-BUS_DESA.x,y-BUS_DESA.y)<95)return{label:'Terminal: bus ke Kota Sebelah',run:()=>busPanel(true)};return}
    for(const[hx,hy,label,run]of hotspots)if(Math.hypot(x-hx,y-hy)<95)return{label,run};
    const near=knpcs.filter(n=>Math.hypot(n.x-x,n.y-y)<70).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
    if(near.length>1)return{label:`${near.length} warga kota dekat: pilih`,run:()=>dialog('Pilih warga kota','Mau bicara dengan siapa?',[...near.map(n=>[NPCK[n.i][0],()=>talkKota(n.i)] as [string,()=>void]),['Batal',()=>{}]])};
    if(near.length)return{label:NPCK[near[0].i][0],run:()=>talkKota(near[0].i)};
  }
  function tick(dt:number,dark:number){
    night.setAlpha(dark*.42);
    lamps.forEach((l,i)=>l.setAlpha(dark*(.8+Math.sin(sc.time.now/180+i)*.12)));
    for(const car of cars){car.x+=car.getData('v')*dt;if(car.x>CX+CW+90)car.x=CX-90;if(car.x<CX-90)car.x=CX+CW+90}
    for(const n of knpcs){
      const dp=Math.hypot(n.x-s.x,n.y-s.y);
      if(u.kota&&dp<52){n.dir=Math.abs(s.x-n.x)>Math.abs(s.y-n.y)?(s.x<n.x?1:2):(s.y<n.y?3:0);
        n.img.setTexture(`kn${n.i}${n.dir}${Math.floor(sc.time.now/2600+n.i)%5===4?BLINK:0}`).setPosition(n.x,n.y).setDepth(n.y);continue}
      if(n.wait>0){n.wait-=dt;n.img.setTexture(`kn${n.i}0${Math.floor(sc.time.now/2600+n.i)%5===4?BLINK:0}`).setPosition(n.x,n.y).setDepth(n.y);continue}
      const dx=n.tx-n.x;
      if(Math.abs(dx)<8){n.wait=1.5+Math.random()*3.5;n.tx=CX+140+Math.random()*(CW-280)}
      else{n.dir=dx<0?1:2;n.x+=Math.sign(dx)*Math.min(64*dt,Math.abs(dx));n.t+=dt*8;
        n.img.setTexture(`kn${n.i}${n.dir}${1+Math.floor(n.t)%WALK}`).setPosition(n.x,n.y).setDepth(n.y)}
    }
  }
  function mini(m:CanvasRenderingContext2D){
    const k=130/CW;m.fillStyle='#7d8a72';m.fillRect(0,0,130,130);
    m.fillStyle='#3c4046';m.fillRect(0,(590)*k,130,110*k);
    m.fillStyle='#5f8a4a';m.beginPath();m.ellipse(1330*k,880*k,190*k,95*k,0,0,7);m.fill();
    m.fillStyle='#e8dcc8';for(const[,x,y]of B)m.fillRect((x-CX-90)*k,(y-CY-120)*k,180*k,120*k);
    m.fillStyle='#ffd34d';for(const n of knpcs)m.fillRect((n.x-CX)*k-2,(n.y-CY)*k-2,4,4);
    m.fillStyle='#fff';m.beginPath();m.arc((s.x-CX)*k,(s.y-CY)*k,4,0,7);m.fill();m.strokeStyle='#2a190b';m.stroke();
    m.fillStyle='#2a190b';m.font='bold 10px sans-serif';m.textAlign='center';m.fillText('KOTA',65,12);
  }
  return{find,tick,mini,blocked,busPanel,hotelPanel};
}
