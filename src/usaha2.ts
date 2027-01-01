import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,dab,soft,facet,material,roofTiles,windowPane} from './art';
import {CALON_KOS} from './desa2';
import {panelKaryawan} from './karyawan';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
export const KOS={x:1460,y:2680},KOLAM={x:1680,y:1620},PABRIK={x:1500,y:1080};
const KOS_HARGA=[1500000,2000000,3000000,4500000],KOS_KAMAR=[0,4,8,12,18],SEWA=25000;
const KOLAM_HARGA=[600000,800000],KOLAM_KAP=[0,30,60];
const BENIH:Record<string,{n:string;harga:number;tumbuh:number}>={lele:{n:'Lele',harga:2000,tumbuh:34},nila:{n:'Nila',harga:2500,tumbuh:30},mujair:{n:'Mujair',harga:1800,tumbuh:30},gurame:{n:'Gurame',harga:6000,tumbuh:22},koi_hias:{n:'Koi hias',harga:40000,tumbuh:16},cupang_hias:{n:'Cupang hias',harga:20000,tumbuh:20},louhan_hias:{n:'Louhan hias',harga:50000,tumbuh:14}};
const PABRIK_HARGA=[1200000,1500000],PABRIK_BATCH=[0,5,10];
// Ide 2 sewa kos + Ide 5 kolam budidaya + Ide 10 pabrik tahu/tempe.
export function makeUsaha2(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const sewaPer=()=>SEWA+(u.kosAc?10000:0)+(u.kosWifi?5000:0)+(u.kosLaundry?5000:0)+(u.kosKantin?5000:0);
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const spend=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u.modal2+=n;log(`${why} -${rp(n)}`);return true};
  const earn=(n:number,why:string)=>{s.money+=n;s.earned+=n;u.pendapatan2+=n;log(`${why} +${rp(n)}`)};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const papan=(x:number,y:number,t:string)=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  // ---- visual kos: bangunan 2 lantai, jendela menyala sesuai penghuni ----
  const drawKos=()=>tex(sc,'kos',300,250,c=>{
    soft(c,150,238,130,13);
    c.fillStyle='#e8dcc0';c.fillRect(35,80,230,152);material(c,35,80,230,152,'bata');
    c.fillStyle='#d9c9a4';c.fillRect(35,152,230,6);
    roofTiles(c,14,24,272,66,'#b8432a');
    const lantai=u.kos>=4?3:2,perLantai=u.kos>=4?6:4;
    for(let r=0;r<lantai;r++)for(let i=0;i<perLantai;i++){const x=perLantai===6?44+i*38:52+i*54,y=lantai===3?92+r*42:98+r*64,w=perLantai===6?26:28,h=lantai===3?30:36,isi=r*perLantai+i<(u.penghuni||0);
      c.fillStyle='#5b381c';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle=isi?'#ffd98a':'#9fc4d4';c.fillRect(x,y,w,h);
      c.fillStyle='#5b381c';c.fillRect(x+w/2-1,y,3,h);c.fillRect(x,y+h/2-1,w,3);
      if(isi){c.fillStyle='#7a4a2a';c.beginPath();c.arc(x+w/2,y+h-10,6,0,7);c.fill()}}
    if(u.kosLaundry){c.fillStyle='#2a7ac0';c.beginPath();c.roundRect(36,196,62,22,5);c.fill();c.fillStyle='#fff';c.font='bold 11px Verdana';c.textAlign='center';c.fillText('LAUNDRY',67,211)}
    if(u.kosKantin){c.fillStyle='#c6452e';c.beginPath();c.roundRect(202,196,62,22,5);c.fill();c.fillStyle='#fff';c.font='bold 11px Verdana';c.textAlign='center';c.fillText('KANTIN',233,211)}
    c.fillStyle='#6a4526';c.fillRect(132,196,36,36);c.fillStyle='#f0c430';c.beginPath();c.arc(160,214,3,0,7);c.fill();
    facet(c,35,80,230,152); // sisi gelap + AO alas kos
    c.fillStyle='#4d2f17';c.beginPath();c.roundRect(88,52,124,30,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(92,56,116,22);
    c.fillStyle='#3d220d';c.font='bold 15px Verdana';c.textAlign='center';c.fillText('KOS-KOSAN',150,72,112);
    if(u.kosAc)for(let i=0;i<4;i++){c.fillStyle='#d8dee6';c.fillRect(56+i*54,140,26,12);c.fillStyle='#8a94a0';c.fillRect(58+i*54,143,22,2);c.fillRect(58+i*54,147,22,2)}
    if(u.kosWifi){c.fillStyle='#2a5a8a';c.beginPath();c.roundRect(196,88,66,22,5);c.fill();c.fillStyle='#fff';c.font='bold 12px Verdana';c.textAlign='center';c.fillText('WiFi',229,103)}
    // jemuran samping
    c.strokeStyle='#4d3a2a';c.lineWidth=2;c.beginPath();c.moveTo(268,120);c.lineTo(296,132);c.stroke();
    ['#2f6f8f','#d9a13b','#b8433a'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(272+i*8,124+i*3,7,16)});
  });
  drawKos();
  const kosImg=u.kos?sc.add.image(KOS.x,KOS.y,'kos').setOrigin(.5,.94).setDepth(KOS.y).setScale(.8+.04*Math.min(3,u.kos)):undefined;
  const papanKos=papan(KOS.x,KOS.y+26,u.kos?`Kos ${s.name.replace(/[<&]/g,'')} · ${u.penghuni}/${KOS_KAMAR[u.kos]} penghuni`:'LAHAN KOS · dekat terminal');
  const segarKos=()=>{drawKos();kosImg?.setTexture('kos');papanKos.setText(`Kos ${s.name.replace(/[<&]/g,'')} · ${u.penghuni}/${KOS_KAMAR[u.kos]} penghuni`)};
  // ---- visual kolam budidaya: air, jaring, ikan berenang ----
  const g=sc.add.graphics().setDepth(KOLAM.y-60);
  const drawKolam=()=>{
    g.clear();const{x,y}=KOLAM,w=170+u.kolam*40,h=100+u.kolam*22;
    if(!u.kolam){g.fillStyle(0x12200a,.2).fillEllipse(x+8,y+34,150,16,10);g.fillStyle(0x9a7a44).fillEllipse(x,y,190,104,10);g.fillStyle(0x7d9a3a).fillEllipse(x,y-4,168,88,10);
      g.fillStyle(0x6a4526);for(const dx of[-92,92])g.fillRect(x+dx-3,y-30,6,44);return}
    g.fillStyle(0x12200a,.25).fillEllipse(x+10,y+h/2+8,w*.62,20,10);
    g.fillStyle(0x8a6a3a).fillEllipse(x,y,w+26,h+22,10);
    g.fillStyle(0x2e7a9a).fillEllipse(x,y,w,h,10);
    g.fillStyle(0x4fa8c8,.7).fillEllipse(x-w*.18,y-h*.18,w*.55,h*.5,10);
    g.lineStyle(2,0xffffff,.35);
    for(let i=0;i<4;i++)g.strokeEllipse(x,y,w*(.35+i*.18),h*(.35+i*.18),10);
    // tiang + jaring tepi
    g.fillStyle(0x6a4526);
    for(const dx of[-w/2-6,w/2+6]){g.fillRect(x+dx-3,y-h/2-26,6,40);g.fillRect(x+dx-3,y+h/2-14,6,40)}
    g.lineStyle(1.5,0xd8dee6,.8).lineBetween(x-w/2-6,y-h/2-24,x+w/2+6,y-h/2-24);
    for(let i=1;i<8;i++)g.lineBetween(x-w/2-6+i*(w+12)/8,y-h/2-24,x-w/2-6+i*(w+12)/8,y-h/2-2);
  };
  drawKolam();
  const ikanArt:Phaser.GameObjects.Image[]=[];
  tex(sc,'ikan-kolam',34,18,c=>{c.fillStyle='#5a7a8a';c.beginPath();c.ellipse(14,9,12,6,0,0,7);c.fill();c.beginPath();c.moveTo(24,9);c.lineTo(33,3);c.lineTo(33,15);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(7,7,2,0,7);c.fill();c.fillStyle='#2a190b';c.beginPath();c.arc(7,7,1,0,7);c.fill()});
  const nIkan=u.kolam&&u.ikanJumlah?Math.min(10,2+Math.floor(u.ikanJumlah/4)):0;
  for(let i=0;i<nIkan;i++)ikanArt.push(sc.add.image(KOLAM.x,KOLAM.y,'ikan-kolam').setDepth(KOLAM.y-50).setScale(.7+u.ikanTumbuh/130).setAlpha(.9));
  const gelembung=[0,1,2,3,4].map(i=>sc.add.circle(KOLAM.x-40+i*20,KOLAM.y+18,4,0xd8f2ff,.75).setDepth(KOLAM.y-48).setVisible(!!u.aerator));
  if(u.aerator){const ag=sc.add.graphics().setDepth(KOLAM.y-46);ag.fillStyle(0x3a6a8a).fillRoundedRect(KOLAM.x+52,KOLAM.y-44,44,30,6);ag.fillStyle(0x6cc8f5).fillCircle(KOLAM.x+74,KOLAM.y-29,9);ag.lineStyle(3,0x2a4a6a).lineBetween(KOLAM.x+60,KOLAM.y-14,KOLAM.x+40,KOLAM.y+8)}
  papan(KOLAM.x,KOLAM.y+78,u.kolam?(u.ikanJumlah?`Kolam ${items[u.ikanJenis]?.n??''} ${u.ikanJumlah} ekor · tumbuh ${Math.min(100,Math.floor(u.ikanTumbuh))}%`:'Kolam budidaya · kosong'):'LAHAN KOLAM · tepi sungai');
  // ---- visual pabrik tahu/tempe: bangunan, cerobong asap, papan ----
  tex(sc,'pabrik',300,240,c=>{
    soft(c,150,228,130,12);
    c.fillStyle='#e5d3ae';c.fillRect(40,96,220,126);material(c,40,96,220,126,'beton');facet(c,40,96,220,126);
    c.fillStyle='#c9b088';for(let y=116;y<222;y+=22)c.fillRect(40,y,220,3);
    roofTiles(c,22,54,128,52,'#8a5030');roofTiles(c,150,54,128,52,'#9a5a38');
    c.fillStyle='#8d6a52';c.fillRect(228,26,24,58);c.fillStyle='#6a4a38';c.fillRect(224,20,32,10);
    for(let i=0;i<3;i++){const x=58+i*56;c.fillStyle='#5b381c';c.fillRect(x-3,120,40,46);c.fillStyle='#bfe0ea';c.fillRect(x,123,34,40);c.fillStyle='#5b381c';c.fillRect(x+15,123,3,40)}
    c.fillStyle='#5a3a20';c.fillRect(118,178,64,44);c.strokeStyle='#3d220d';c.lineWidth=3;c.strokeRect(118,178,64,44);c.beginPath();c.moveTo(118,200);c.lineTo(182,200);c.stroke();
    // karung kedelai + papan tahu tempe
    for(const[x,y]of[[52,214],[78,218]]){c.fillStyle='#c9b088';c.beginPath();c.ellipse(x,y,15,11,0,0,7);c.fill();c.fillStyle='#e8d9a8';c.beginPath();c.ellipse(x,y-6,11,5,0,0,7);c.fill()}
    c.fillStyle='#4d2f17';c.beginPath();c.roundRect(62,128,176,32,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(66,132,168,24);
    c.fillStyle='#3d220d';c.font='bold 15px Verdana';c.textAlign='center';c.fillText(u.merek?('MEREK '+s.name.toUpperCase().slice(0,12)):'PABRIK TAHU TEMPE',150,149,164);
  });
  if(u.pabrik)sc.add.image(PABRIK.x,PABRIK.y,'pabrik').setOrigin(.5,.94).setDepth(PABRIK.y).setScale(.85+.12*u.pabrik);
  papan(PABRIK.x,PABRIK.y+24,u.pabrik?`Pabrik tahu tempe level ${u.pabrik}`:'LAHAN PABRIK · dekat pasar');
  const asap=[0,1,2].map(i=>sc.add.circle(PABRIK.x+96,PABRIK.y-196,10,0xf4f1e8,.55).setDepth(PABRIK.y+2).setVisible(u.pabrik>0));
  // ---- lomba mancing mingguan di dermaga ----
  const LOMBA={x:2960,y:1110};
  tex(sc,'banner-lomba',260,120,c=>{
    c.fillStyle='#6a4526';c.fillRect(14,30,8,86);c.fillRect(238,30,8,86);
    c.fillStyle='#1f6a8a';c.beginPath();c.roundRect(8,8,244,52,8);c.fill();
    c.fillStyle='#f6e3b0';c.font='bold 21px Verdana';c.textAlign='center';c.fillText('LOMBA MANCING',130,34);
    c.font='13px Verdana';c.fillText('tiap hari ke-7 · hadiah + trofi',130,54);
    c.fillStyle='#f0c430';c.beginPath();c.moveTo(116,70);c.lineTo(144,70);c.lineTo(140,92);c.lineTo(120,92);c.closePath();c.fill();c.fillRect(126,92,8,10);c.fillRect(116,102,28,6);
  });
  sc.add.image(LOMBA.x,LOMBA.y,'banner-lomba').setOrigin(.5,.95).setDepth(LOMBA.y);
  const papanTrofi=papan(LOMBA.x,LOMBA.y+22,'');
  const segarTrofi=()=>papanTrofi.setText(u.trofi?`Trofi mancingmu: ${u.trofi}`:'Lomba mancing dermaga');
  segarTrofi();
  const mingguIni=()=>Math.floor((s.day-1)/7)+1;
  function lombaPanel(){
    const hariLomba=s.day%7===0,terdaftar=u.lombaMinggu===mingguIni(),sudahKlaim=u.lombaMinggu===-mingguIni()||u.pmcLombaMinggu===-mingguIni(),lombaLain=u.pmcLombaMinggu===mingguIni();
    const sisa=7-(s.day%7||7);
    const klaim=terdaftar&&u.lombaSkor>0&&(!hariLomba||s.minutes>=1080);
    sheet('Lomba mancing mingguan',
      `${hariLomba?'HARI INI lomba! Mancing di sungai/dermaga, tiap ikan jadi poin (langka = poin besar).':'Lomba berikutnya hari ke-'+(s.day+sisa)+' ('+sisa+' hari lagi), daftar sekarang juga bisa.'}<br>`+
      `Pendaftaran ${rp(25000)} · Juara 1 (150+ poin) ${rp(500000)}+trofi · Juara 2 (80+) ${rp(250000)}+trofi · Juara 3 (30+) ${rp(100000)}<br>`+
      `${terdaftar?`Terdaftar minggu ini · poinmu ${u.lombaSkor} · ikan terbaik ${u.lombaBest} poin`:sudahKlaim?'Hadiah lomba minggu ini sudah diambil. Daftar lagi minggu depan.':lombaLain?'Kamu sudah terdaftar di lomba pemancingan minggu ini. Satu lomba per minggu.':'Belum terdaftar minggu ini.'} · Trofi terkumpul ${u.trofi}`,[],
      [...(!terdaftar&&!sudahKlaim&&!lombaLain?[[`Daftar lomba ${rp(25000)}`,()=>{if(s.money<25000)return say('Uang kurang.');s.money-=25000;s.spent+=25000;u.lombaMinggu=mingguIni();u.lombaSkor=0;u.lombaBest=0;log(`Daftar lomba mancing -${rp(25000)}`);save();say('Terdaftar! Mancing sebanyaknya di hari lomba.');lombaPanel()}] as [string,()=>void]]:[]),
       ...(klaim?[['Ambil hadiah lomba',()=>{const p=u.lombaSkor,hadiah=p>=150?500000:p>=80?250000:p>=30?100000:25000,juara=p>=150?1:p>=80?2:p>=30?3:0;
         if(juara<=2&&juara>0)u.trofi++;u.lombaSkor=0;u.lombaBest=0;u.lombaMinggu=-mingguIni();u.pmcLombaMinggu=-mingguIni();s.money+=hadiah;s.earned+=hadiah;s.xp+=40;if(juara)s.p5.rep+=6;
         log(`Hadiah lomba mancing +${rp(hadiah)}`);save();segarTrofi();say(juara?`Juara ${juara} lomba mancing! +${rp(hadiah)}${juara<=2?' dan trofi':''}.`:`Hadiah hiburan +${rp(hadiah)}.`);lombaPanel()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function olahanPanel(){
    const buat=(k:string,bahanK:string,perlu:number,hasil:number)=>()=>{if(has(bahanK)<perlu)return say(`Butuh ${perlu} ${items[bahanK].n}, di Tas ${has(bahanK)}.`);
      s.inv[bahanK]-=perlu;if(s.inv[bahanK]<=0)delete s.inv[bahanK];s.inv[k]=(s.inv[k]??0)+hasil;s.xp+=8;save();say(`${perlu} ${items[bahanK].n} jadi ${hasil} ${items[k].n}, masuk Tas.`);olahanPanel()};
    sheet('Olahan ternak',`Susu di Tas ${has('susu')} · telur ${has('telur')}<br>Keju desa ${rp(items.keju.sell!)} (2 susu) · Telur asin ${rp(items.telurasin.sell!)} (3 telur jadi 2). Jual di Pasar Desa atau online.`,[],
      [['Buat keju (2 susu)',buat('keju','susu',2,1)],['Buat telur asin (3 telur)',buat('telurasin','telur',3,2)],['Kembali',panel]]);
  }
  // ---- panel kos ----
  function kosPanel(){
    if(!u.kos)return sheet('Sewa kos',`Bangun kos dekat terminal. Penghuni datang bertahap dan membayar sewa tiap pagi.<br>${CALON_KOS.length} warga perluasan kini ngekos di Kos Sukamaju dekat Terminal (pulang jalan tiap malam): ${CALON_KOS.join(', ')}. Bila kosmu dibangun, mereka calon penghuni pertamamu; kamar terisi bertahap.`,[{label:`Bangun kos 4 kamar<br>${rp(KOS_HARGA[0])}`,off:s.money<KOS_HARGA[0],fn:()=>{if(spend(KOS_HARGA[0],'Bangun kos')){u.kos=1;s.p5.rep+=5;redo()}}}],[['Kembali',panel]]);
    const kamar=KOS_KAMAR[u.kos];
    sheet('Sewa kos',`Level ${u.kos} (${u.kos>=4?'3 lantai':'2 lantai'}) · penghuni ${u.penghuni}/${kamar} kamar · sewa ${rp(sewaPer())}/penghuni/hari dibayar tiap pagi${u.kosAc?' · AC':''}${u.kosWifi?' · WiFi':''}${u.kosLaundry?' · laundry':''}${u.kosKantin?' · kantin':''}<br>Perkiraan pemasukan ${rp(u.penghuni*sewaPer())}/hari. Fasilitas menaikkan sewa dan penghuni lebih betah. Penghuni baru datang sendiri bila ada kamar kosong.<br>Warga perluasan yang ngekos dekat Terminal dan berminat pindah ke kosmu: ${CALON_KOS.join(', ')}.`,[],
      [...(u.kos<4?[[u.kos===3?`Bangun lantai 3 jadi ${KOS_KAMAR[4]} kamar ${rp(KOS_HARGA[3])}`:`Tambah kamar jadi ${KOS_KAMAR[u.kos+1]} ${rp(KOS_HARGA[u.kos])}`,()=>{if(spend(KOS_HARGA[u.kos],u.kos===3?'Lantai 3 kos':'Tambah kamar kos')){u.kos++;s.p5.rep+=u.kos>=4?6:4;redo()}}] as [string,()=>void]]:[]),
       ...(!u.kosLaundry?[[`Laundry kos ${rp(700000)} (sewa +${rp(5000)}/penghuni)`,()=>{if(spend(700000,'Laundry kos')){u.kosLaundry=1;s.p5.rep+=3;redo()}}] as [string,()=>void]]:[]),
       ...(!u.kosKantin?[[`Kantin kos ${rp(900000)} (sewa +${rp(5000)}/penghuni, penghuni betah)`,()=>{if(spend(900000,'Kantin kos')){u.kosKantin=1;s.p5.rep+=3;redo()}}] as [string,()=>void]]:[]),
       ...(u.penghuni<kamar?[[`Promosi kos ${rp(50000)} (penghuni cepat datang)`,()=>{if(s.money<50000)return say('Uang kurang.');s.money-=50000;s.spent+=50000;const masuk=Math.min(2,kamar-u.penghuni);u.penghuni+=masuk;log(`Promosi kos -${rp(50000)}`);save();segarKos();say(masuk>1?'Dua penghuni baru masuk kos.':'Satu penghuni baru masuk kos.');kosPanel()}] as [string,()=>void]]:[]),
       ...(!u.kosAc?[[`Pasang AC semua kamar ${rp(600000)} (sewa +${rp(10000)})`,()=>{if(spend(600000,'AC kos')){u.kosAc=1;s.p5.rep+=3;redo()}}] as [string,()=>void]]:[]),
       ['Asisten pribadi',()=>panelKaryawan(sc,s,say,'kos',redo,kosPanel)],
       ...(!u.kosWifi?[[`Pasang WiFi kos ${rp(400000)} (sewa +${rp(5000)}, cepat penuh)`,()=>{if(spend(400000,'WiFi kos')){u.kosWifi=1;s.p5.rep+=2;redo()}}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  // ---- panel kolam ----
  function kolamPanel(){
    if(!u.kolam)return sheet('Kolam budidaya','Bangun kolam di tepi sungai. Tebar benih, beri pakan tiap hari, panen saat tumbuh 100%.',[{label:`Bangun kolam kapasitas ${KOLAM_KAP[1]} ekor<br>${rp(KOLAM_HARGA[0])}`,off:s.money<KOLAM_HARGA[0],fn:()=>{if(spend(KOLAM_HARGA[0],'Bangun kolam')){u.kolam=1;s.p5.rep+=4;redo()}}}],[['Kembali',panel]]);
    const kap=KOLAM_KAP[u.kolam],siap=u.ikanJumlah>0&&u.ikanTumbuh>=100;
    const cells=!u.ikanJumlah?Object.entries(BENIH).map(([k,b])=>({k,label:`Benih ${b.n} x${kap}<br>${rp(b.harga*kap)} · jual ${rp(items[k].sell!)}/ekor`,off:s.money<b.harga*kap,fn:()=>{if(spend(b.harga*kap,'Benih '+b.n)){u.ikanJenis=k;u.ikanJumlah=kap;u.ikanTumbuh=0;u.ikanPakan=0;redo()}}})):[];
    sheet('Kolam budidaya',u.ikanJumlah?`${items[u.ikanJenis].n} ${u.ikanJumlah} ekor · tumbuh ${Math.min(100,Math.floor(u.ikanTumbuh))}% · pakan hari ini ${u.ikanPakan===s.day?'sudah':'belum'}<br>${siap?'Siap panen! Hasil masuk Tas, jual di pasar atau toko ikan.':'Beri pakan tiap hari agar cepat besar.'}`:`Kolam kosong · kapasitas ${kap} ekor. Pilih benih:`,cells,
      [...(u.ikanJumlah&&!siap&&u.ikanPakan!==s.day?[[has('pakan')?'Beri pakan (1 Pakan ternak)':`Beri pakan ${rp(15000)}`,()=>{if(has('pakan')){if(--s.inv.pakan<=0)delete s.inv.pakan}else{if(s.money<15000)return say('Uang kurang.');s.money-=15000;s.spent+=15000;log(`Pakan kolam -${rp(15000)}`)}u.ikanPakan=s.day;s.xp+=4;save();say('Ikan diberi pakan, berebut makan.');kolamPanel()}] as [string,()=>void]]:[]),
       ...(siap?[['Panen semua ikan',()=>{const n=u.ikanJumlah,k=u.ikanJenis;s.inv[k]=(s.inv[k]??0)+n;s.xp+=20;s.fishXp+=20;u.ikanJumlah=0;u.ikanJenis='';u.ikanTumbuh=0;save();say(`Panen ${items[k].n} x${n} masuk Tas.`);redo()}] as [string,()=>void]]:[]),
       ...(!u.aerator?[[`Pasang aerator ${rp(500000)} (tumbuh 50% lebih cepat)`,()=>{if(spend(500000,'Aerator kolam')){u.aerator=1;s.p5.rep+=2;redo()}}] as [string,()=>void]]:[]),
       ...(siap&&u.ikanJumlah>=kap?[['Panen raya: jual borongan +30%',()=>{const n=u.ikanJumlah,k=u.ikanJenis,total=Math.round((items[k].sell??0)*n*1.3);u.ikanJumlah=0;u.ikanJenis='';u.ikanTumbuh=0;s.xp+=30;s.fishXp+=30;s.p5.rep+=4;earn(total,'Panen raya '+items[k].n);save();say(`Panen raya ${items[k].n} x${n}: +${rp(total)}. Warga ikut menonton!`);redo()}] as [string,()=>void]]:[]),
       ['Asisten pribadi',()=>panelKaryawan(sc,s,say,'kolam',redo,kolamPanel)],
       ...(u.kolam<2?[[`Perbesar kolam jadi ${KOLAM_KAP[2]} ekor ${rp(KOLAM_HARGA[1])}`,()=>{if(spend(KOLAM_HARGA[1],'Perbesar kolam')){u.kolam=2;s.p5.rep+=3;redo()}}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  // ---- panel pabrik ----
  function pabrikPanel(){
    if(!u.pabrik)return sheet('Pabrik tahu tempe','Bangun pabrik dekat pasar. Kedelai diolah jadi tahu dan tempe, jual di pasar atau titip di warungmu.',[{label:`Bangun pabrik ${PABRIK_BATCH[1]} batch/hari<br>${rp(PABRIK_HARGA[0])}`,off:s.money<PABRIK_HARGA[0],fn:()=>{if(spend(PABRIK_HARGA[0],'Bangun pabrik')){u.pabrik=1;s.p5.rep+=5;redo()}}}],[['Kembali',panel]]);
    if(u.produksiHari!==s.day){u.produksiHari=s.day;u.produksi=0}
    const batch=PABRIK_BATCH[u.pabrik],sisa=batch-u.produksi;
    const buat=(k:string,bahanK='kedelai')=>()=>{if(has(bahanK)<1)return say(items[bahanK].n+' habis.'+(bahanK==='kedelai'?' Beli di Toko Tani.':' Produksi tahu dulu.'));if(sisa<=0)return say('Produksi hari ini sudah penuh. Besok lagi.');
      if(--s.inv[bahanK]<=0)delete s.inv[bahanK];const hasil=2+(u.merek?1:0);s.inv[k]=(s.inv[k]??0)+hasil;u.produksi++;s.xp+=6;save();say(`1 ${items[bahanK].n} jadi ${hasil} ${items[k].n}${u.merek?' kemasan merekmu':''}, masuk Tas.`);pabrikPanel()};
    const titip=()=>{const ks=['tahu','tempe','keripiktahu','susukedelai'].filter(k=>has(k)>0);
      if(!ks.length)return say('Belum ada produk pabrik di Tas.');
      if(!s.p5.b.includes('warung'))return say('Bangun warung dulu lewat Milik, baru bisa titip jual.');
      let n=0;for(const k of ks){n+=has(k);s.p5.shop[k]=(s.p5.shop[k]??0)+has(k);delete s.inv[k]}
      save();say(n+' produk dititip ke stok warungmu.');pabrikPanel()};
    sheet('Pabrik tahu tempe',`Level ${u.pabrik} · produksi hari ini ${batch-sisa}/${batch} batch · kedelai di Tas ${has('kedelai')}<br>1 kedelai → ${2+(u.merek?1:0)} tahu/tempe/susu kedelai, 1 tahu → ${2+(u.merek?1:0)} keripik tahu${u.merek?' (kemasan merekmu, hasil +1)':''}. Jual di Pasar Desa atau titip di warung sendiri.`,[],
      [['Produksi tahu',buat('tahu')],['Produksi tempe',buat('tempe')],['Keripik tahu (dari tahu)',buat('keripiktahu','tahu')],['Susu kedelai',buat('susukedelai')],['Titip produk ke warung',titip],
       ...(!u.merek?[[`Kemasan merek sendiri ${rp(800000)} (hasil produksi +1)`,()=>{if(spend(800000,'Kemasan merek')){u.merek=1;s.p5.rep+=4;redo()}}] as [string,()=>void]]:[]),
       ['Asisten pribadi',()=>panelKaryawan(sc,s,say,'pabrik',redo,pabrikPanel)],
       ...(u.pabrik<2?[[`Naikkan pabrik jadi ${PABRIK_BATCH[2]} batch/hari ${rp(PABRIK_HARGA[1])}`,()=>{if(spend(PABRIK_HARGA[1],'Naikkan pabrik')){u.pabrik=2;s.p5.rep+=4;redo()}}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function panel(){
    sheet('Kos, kolam, pabrik & lomba',`Kos ${u.kos?`${u.penghuni}/${KOS_KAMAR[u.kos]} penghuni`:'belum dibangun'} · Kolam ${u.kolam?(u.ikanJumlah?`${items[u.ikanJenis].n} ${Math.min(100,Math.floor(u.ikanTumbuh))}%`:'kosong'):'belum dibangun'} · Pabrik ${u.pabrik?'level '+u.pabrik:'belum dibangun'}<br>Pendapatan ketiganya ${rp(u.pendapatan2)} · modal ${rp(u.modal2)} (lihat Pembukuan di Usaha).`,[],
      [['Sewa kos',kosPanel],['Kolam budidaya',kolamPanel],['Pabrik tahu tempe',pabrikPanel],['Lomba mancing',lombaPanel],['Olahan ternak',olahanPanel]]);
  }
  // ---- harian: sewa, penghuni, pertumbuhan ikan ----
  let clock=0;
  function tick(dt:number){
    const v=sc.cameras.main.worldView,near=(x:number,y:number)=>Math.abs(x-v.centerX)<v.width&&Math.abs(y-v.centerY)<v.height;
    if(near(KOLAM.x,KOLAM.y)){
      ikanArt.forEach((im,i)=>{const t=sc.time.now/1400+i*1.3;im.setPosition(KOLAM.x+Math.cos(t)*(46+i*4),KOLAM.y+Math.sin(t*1.7)*(20+i*2)).setFlipX(Math.sin(t)>0)});
      gelembung.forEach((b,i)=>{const t=((sc.time.now/1100)+i/5)%1;b.setPosition(KOLAM.x-40+i*20+Math.sin(t*9+i)*4,KOLAM.y+22-t*44).setRadius(2.5+t*3.5).setAlpha(.8*(1-t))})}
    if(near(PABRIK.x,PABRIK.y))asap.forEach((a,i)=>{const t=((sc.time.now/2600)+i/3)%1;a.setPosition(PABRIK.x+96+t*26,PABRIK.y-196-t*64).setRadius(8+t*16).setAlpha(.5*(1-t))});
    if((clock+=dt)<1)return;clock=0;
    if(!u.hari2){u.hari2=s.day;return}
    if(s.day-u.hari2>60)u.hari2=s.day-60;
    while(u.hari2<s.day){u.hari2++;
      if(u.kos){const kamar=KOS_KAMAR[u.kos],sebelum=u.penghuni;
        if(u.penghuni>0){const sewa=u.penghuni*sewaPer();earn(sewa,'Sewa kos');say(`Sewa kos ${u.penghuni} penghuni: +${rp(sewa)}.`)}
        if(u.penghuni<kamar&&Math.random()<(u.kosWifi?.95:.75)){u.penghuni=Math.min(kamar,u.penghuni+(u.kosWifi&&Math.random()<.4?2:1));say('Penghuni baru masuk kos.')}
        else if(u.penghuni>1&&Math.random()<Math.max(.005,(u.kosAc?.02:.08)-(u.kosKantin?.03:0)-(u.kosLaundry?.02:0))){u.penghuni--;say('Satu penghuni pindah dari kos.')}
        if(u.penghuni!==sebelum)segarKos()}
      if(u.ikanJumlah&&u.ikanTumbuh<100){
        if(u.ikanPakan===u.hari2-1){u.ikanTumbuh=Math.min(100,u.ikanTumbuh+(BENIH[u.ikanJenis]?.tumbuh??30)*(u.aerator?1.5:1));if(u.ikanTumbuh>=100)say(`Ikan kolam siap panen! Datang ke kolam budidaya.`)}
        else u.ikanTumbuh=Math.min(100,u.ikanTumbuh+6);
      }
      save();
    }
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(Math.hypot(x-KOS.x,y-KOS.y)<110)return{label:u.kos?'Kos-kosan':'Bangun kos',run:kosPanel};
    if(Math.hypot(x-KOLAM.x,y-KOLAM.y)<115)return{label:u.kolam?'Kolam budidaya':'Bangun kolam',run:kolamPanel};
    if(Math.hypot(x-LOMBA.x,y-LOMBA.y)<95)return{label:'Lomba mancing',run:lombaPanel};
    if(Math.hypot(x-PABRIK.x,y-PABRIK.y)<110)return{label:u.pabrik?'Pabrik tahu tempe':'Bangun pabrik',run:pabrikPanel};
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    m.fillStyle='#e8a13c';m.fillRect((KOS.x-ox)*k-3,(KOS.y-oy)*k-3,6,6);
    m.fillStyle='#4fa8c8';m.beginPath();m.arc((KOLAM.x-ox)*k,(KOLAM.y-oy)*k,4,0,7);m.fill();
    m.fillStyle='#d9c9a0';m.fillRect((PABRIK.x-ox)*k-3,(PABRIK.y-oy)*k-3,6,6);
    m.fillStyle='#f0c430';m.beginPath();m.arc((LOMBA.x-ox)*k,(LOMBA.y-oy)*k,4,0,7);m.fill();
  }
  return{find,tick,mini,panel};
}
