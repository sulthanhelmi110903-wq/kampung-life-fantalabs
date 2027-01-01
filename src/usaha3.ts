import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {items} from './items';
import {Save,storeSave} from './save';
import {tex,soft,material,roofTiles,windowPane,facet,dab} from './art';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
export const PMC={x:3000,y:1870};
const HARGA=[1800000,2500000],KAP=[0,200,450],GAJI=35000;
const BENIH:Record<string,{n:string;harga:number}>={lele:{n:'Lele',harga:2500},nila:{n:'Nila',harga:3000},mujair:{n:'Mujair',harga:2200},gurame:{n:'Gurame',harga:7000}};
const FAS=[['pmcSaung','Saung teduh',500000,5000],['pmcKopi','Warung kopi',700000,5000],['pmcToilet','Toilet bersih',400000,3000],['pmcParkir','Area parkir',600000,5000]] as const;
const SPOT:[number,number,number][]=[[2780,1785,-1],[2920,1795,-1],[3060,1795,-1],[3200,1785,-1],[2645,1300,1],[2645,1500,1],[3345,1300,-1],[3345,1500,-1]];
// Usaha pemancingan full: kolam besar di danau Area Pemancingan.
export function makeUsaha3(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const spend=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u.pmcModal+=n;log(`${why} -${rp(n)}`);return true};
  const earn=(n:number,why:string)=>{s.money+=n;s.earned+=n;u.pmcPendapatan+=n;log(`${why} +${rp(n)}`)};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const tiket=()=>20000+(u.pmc>1?10000:0)+FAS.reduce((a,[k,,,naik])=>a+(u[k]?naik:0),0);
  const papan=(x:number,y:number,t:string)=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  // ---- visual loket + gerbang + fasilitas ----
  tex(sc,'pmc-loket',300,230,c=>{
    soft(c,150,218,132,12);
    c.fillStyle='#8a5a30';c.fillRect(52,110,196,100);material(c,52,110,196,100,'papan');facet(c,52,110,196,100);
    c.fillStyle='#a57440';for(let y=126;y<208;y+=18)c.fillRect(52,y,196,3);
    roofTiles(c,26,50,248,68,'#6a8a34');
    c.fillStyle='#3d2a16';c.fillRect(112,138,76,52);c.fillStyle='#bfe0ea';c.fillRect(117,143,66,42);
    c.fillStyle='#6a4526';c.fillRect(104,188,92,10);
    for(let i=0;i<5;i++){c.fillStyle=['#c6452e','#e8b63a','#2f8a4a','#2a6a9a','#d4508a'][i];c.beginPath();c.arc(66+i*10,132,4,0,7);c.fill()}
    c.fillStyle='#4d2f17';c.beginPath();c.roundRect(42,84,216,36,6);c.fill();c.fillStyle='#f6e3b0';c.fillRect(46,88,208,28);
    c.fillStyle='#1f4a5a';c.font='bold 19px Verdana';c.textAlign='center';c.fillText('PEMANCINGAN',150,108,200);
    // joran sewa bersandar
    c.strokeStyle='#3a2a16';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(224+i*7,210);c.lineTo(240+i*7,128);c.stroke()}
  });
  if(u.pmc)sc.add.image(PMC.x,PMC.y,'pmc-loket').setOrigin(.5,.95).setDepth(PMC.y);
  else{const g0=sc.add.graphics().setDepth(PMC.y-4);g0.fillStyle(0x12200a,.2).fillEllipse(PMC.x+8,PMC.y+6,170,18);g0.fillStyle(0x9a7a44).fillEllipse(PMC.x,PMC.y-8,220,64);g0.fillStyle(0x6a4526);for(const dx of[-100,100])g0.fillRect(PMC.x+dx-3,PMC.y-58,6,58);g0.fillStyle(0xc6452e).fillTriangle(PMC.x-97,PMC.y-58,PMC.x-66,PMC.y-48,PMC.x-97,PMC.y-38)}
  papan(PMC.x,PMC.y+30,u.pmc?`Pemancingan ${s.name.replace(/[<&]/g,'')} · tiket ${rp(tiket())} · stok ${u.pmcStok} ekor`:'LAHAN PEMANCINGAN · tepi danau');
  if(u.pmcSaung){tex(sc,'pmc-saung',190,150,c=>{soft(c,95,140,84,9);c.fillStyle='#6a4526';c.fillRect(24,74,7,62);c.fillRect(159,74,7,62);c.fillStyle='#8a6a2e';c.beginPath();c.moveTo(6,80);c.lineTo(95,26);c.lineTo(184,80);c.closePath();c.fill();c.fillStyle='#a8843a';c.beginPath();c.moveTo(6,80);c.lineTo(95,26);c.lineTo(184,80);c.lineTo(164,80);c.lineTo(95,42);c.lineTo(26,80);c.closePath();c.fill();c.fillStyle='#96683a';c.fillRect(34,112,122,10);c.fillStyle='#7a4e28';c.fillRect(42,122,8,16);c.fillRect(140,122,8,16)});
    sc.add.image(2730,1900,'pmc-saung').setOrigin(.5,.95).setDepth(1900);sc.add.image(3270,1900,'pmc-saung').setOrigin(.5,.95).setDepth(1900)}
  if(u.pmcKopi){tex(sc,'pmc-kopi',170,150,c=>{soft(c,85,140,76,9);c.fillStyle='#7a4e28';c.fillRect(28,78,114,58);c.fillStyle='#c6452e';for(let i=0;i<6;i++){c.fillStyle=i%2?'#fbf6e4':'#c6452e';c.beginPath();c.moveTo(16+i*24,80);c.lineTo(40+i*24,80);c.lineTo(34+i*24,50);c.lineTo(10+i*24,50);c.closePath();c.fill()}c.fillStyle='#4d2f17';c.beginPath();c.roundRect(38,16,94,28,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(42,20,86,20);c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('WARUNG KOPI',85,35,82);c.fillStyle='#fff';c.fillRect(52,104,14,12);c.fillRect(78,104,14,12);c.fillRect(104,104,14,12)});
    sc.add.image(2850,1960,'pmc-kopi').setOrigin(.5,.95).setDepth(1960)}
  if(u.pmcToilet){tex(sc,'pmc-toilet',110,130,c=>{soft(c,55,120,48,8);c.fillStyle='#dfe8dc';c.fillRect(18,44,74,74);c.fillStyle='#2a6a9a';c.beginPath();c.moveTo(8,48);c.lineTo(55,20);c.lineTo(102,48);c.closePath();c.fill();c.fillStyle='#5a7a8a';c.fillRect(42,74,26,44);c.fillStyle='#2a6a9a';c.font='bold 13px Verdana';c.textAlign='center';c.fillText('WC',55,66)});
    sc.add.image(3160,1960,'pmc-toilet').setOrigin(.5,.95).setDepth(1960)}
  if(u.pmcParkir){const gp=sc.add.graphics().setDepth(1990);gp.fillStyle(0x5d5a55).fillRoundedRect(2920,1980,300,90,10);gp.lineStyle(3,0xf1e6b8);for(let i=0;i<4;i++)gp.strokeRect(2936+i*72,1996,58,58);papan(3070,2092,'PARKIR')}
  // ---- pengunjung duduk mancing + karyawan jaga ----
  const WARNA=['#2a6a9a','#c6452e','#2f8a4a','#e8a13c','#7a4a9a','#2a8a8a','#b8433a','#4a5a9a'];
  WARNA.forEach((col,i)=>tex(sc,'pmc-tamu'+i,72,84,c=>{
    soft(c,36,78,26,5);
    c.fillStyle='#4a3a2a';c.fillRect(14,64,44,8); // bangku
    c.fillStyle='#3a3f6a';c.fillRect(26,50,20,8);c.fillRect(26,56,7,16);c.fillRect(40,56,7,16); // kaki duduk
    c.fillStyle=col;c.beginPath();c.roundRect(22,26,28,30,8);c.fill();
    c.fillStyle='#e8b48a';c.beginPath();c.arc(36,17,11,0,7);c.fill();
    c.fillStyle=i%3?'#2a190b':'#8a6a2e';c.beginPath();c.arc(36,12,11,Math.PI,0);c.fill();c.fillRect(22,10,28,4); // topi
    c.fillStyle='#2a190b';c.beginPath();c.arc(32,17,1.6,0,7);c.arc(40,17,1.6,0,7);c.fill();
  }));
  tex(sc,'pmc-jaga',64,96,c=>{
    soft(c,32,90,24,5);c.fillStyle='#3a3f6a';c.fillRect(22,58,8,30);c.fillRect(35,58,8,30);
    c.fillStyle='#1f6a8a';c.beginPath();c.roundRect(16,30,32,34,8);c.fill();
    c.fillStyle='#f0c430';c.fillRect(16,44,32,5);
    c.fillStyle='#e8b48a';c.beginPath();c.arc(32,20,12,0,7);c.fill();
    c.fillStyle='#2a190b';c.beginPath();c.arc(32,14,12,Math.PI,0);c.fill();c.fillRect(18,11,28,5);
    c.fillStyle='#2a190b';c.beginPath();c.arc(27,20,1.8,0,7);c.arc(37,20,1.8,0,7);c.fill();
  });
  const tamu:Phaser.GameObjects.Image[]=[],jaga:Phaser.GameObjects.Image[]=[];
  SPOT.forEach(([x,y],i)=>tamu.push(sc.add.image(x,y,'pmc-tamu'+i).setOrigin(.5,.95).setDepth(y).setData('nocull',1).setVisible(false)));
  for(let i=0;i<u.pmcKaryawan;i++)jaga.push(sc.add.image(PMC.x-120+i*90,PMC.y+64,'pmc-jaga').setOrigin(.5,.95).setDepth(PMC.y+66));
  const garis=sc.add.graphics().setDepth(1900);
  const aktifTamu=()=>{const h=s.minutes/60;if(!u.pmc||u.pmcStok<=0||h<6||h>=20)return 0;
    return Math.min(8,2+(u.pmc>1?2:0)+FAS.filter(([k])=>u[k]).length+u.pmcKaryawan+(s.day%7===0?2:0))};
  // ---- panel ----
  function tebarPanel(){
    const sisa=KAP[u.pmc]-u.pmcStok;
    const cells=Object.entries(BENIH).map(([k,b])=>{const n=Math.min(50,sisa);return{k,label:`Tebar benih ${b.n} x${n}<br>${rp(b.harga*n)}`,off:n<=0||s.money<b.harga*n,fn:()=>{if(spend(b.harga*n,'Tebar '+b.n)){u.pmcStok+=n;s.xp+=8;save();say(`${b.n} x${n} ditebar ke kolam pemancingan.`);panel()}}}});
    const dariTas=Object.keys(BENIH).filter(k=>has(k)>0).map(k=>({k,label:`Tebar ${items[k].n} dari Tas x${Math.min(has(k),sisa)}`,off:sisa<=0,fn:()=>{const n=Math.min(has(k),sisa);s.inv[k]-=n;if(s.inv[k]<=0)delete s.inv[k];u.pmcStok+=n;save();say(`${items[k].n} x${n} dari Tas ditebar.`);panel()}}));
    sheet('Tebar stok ikan',`Stok ${u.pmcStok}/${KAP[u.pmc]} ekor. Pengunjung menangkap ikan dari stok ini; stok habis kolam sepi. Tebar dari benih atau ikan hasil kolam budidaya/tangkapan di Tas.`,[...cells,...dariTas],[['Kembali',panel]]);
  }
  function fasPanel(){
    sheet('Fasilitas pemancingan',`Tiket sekarang ${rp(tiket())}/pengunjung. Tiap fasilitas menaikkan tiket dan menarik pengunjung.`,[],
      [...FAS.filter(([k])=>!u[k]).map(([k,n,harga,naik])=>[`Bangun ${n} ${rp(harga)} (tiket +${rp(naik)})`,()=>{if(spend(harga,n)){u[k]=1;s.p5.rep+=3;redo()}}] as [string,()=>void]),
       ['Kembali',panel]]);
  }
  function karyawanPanel(){
    sheet('Karyawan pemancingan',`${u.pmcKaryawan}/3 orang · gaji ${rp(GAJI)}/orang/hari dibayar tiap pagi.<br>Karyawan menjaga kolam, memberi pakan (stok tidak menyusut), dan menarik lebih banyak pengunjung. Tanpa karyawan stok berkurang 2 ekor/hari.`,[],
      [...(u.pmcKaryawan<3?[['Rekrut penjaga '+rp(50000),()=>{if(spend(50000,'Rekrut penjaga kolam')){u.pmcKaryawan++;s.p5.rep+=2;redo()}}] as [string,()=>void]]:[]),
       ...(u.pmcKaryawan>0?[['Lepas 1 penjaga',()=>{u.pmcKaryawan--;save();redo()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function lombaPanel(){
    const minggu=Math.floor((s.day-1)/7)+1,hariLomba=s.day%7===0,terdaftar=u.pmcLombaMinggu===minggu,sudahKlaim=u.pmcLombaMinggu===-minggu||u.lombaMinggu===-minggu,lombaLain=u.lombaMinggu===minggu&&!terdaftar;
    const klaim=terdaftar&&u.lombaSkor>0&&(!hariLomba||s.minutes>=1080);
    sheet('Lomba pemancingan mingguan',
      `${hariLomba?'HARI INI lomba di kolammu! Pengunjung membludak. Mancing sendiri di danau/sungai, tiap ikan jadi poin.':'Lomba berikutnya hari ke-'+(s.day+(7-(s.day%7||7)))+'.'}<br>`+
      `Pendaftaran ${rp(50000)} · Juara 1 (150+ poin) ${rp(750000)}+trofi · Juara 2 (80+) ${rp(400000)}+trofi · Juara 3 (30+) ${rp(200000)}<br>`+
      `${terdaftar?`Terdaftar · poinmu ${u.lombaSkor}`:sudahKlaim?'Hadiah lomba minggu ini sudah diambil. Daftar lagi minggu depan.':lombaLain?'Kamu sudah terdaftar di lomba mancing dermaga minggu ini. Satu lomba per minggu.':'Belum terdaftar minggu ini.'} · Trofi ${u.trofi}`,[],
      [...(!terdaftar&&!sudahKlaim&&!lombaLain?[[`Daftar lomba ${rp(50000)}`,()=>{if(s.money<50000)return say('Uang kurang.');s.money-=50000;s.spent+=50000;u.pmcLombaMinggu=minggu;u.lombaMinggu=minggu;u.lombaSkor=0;u.lombaBest=0;log(`Daftar lomba pemancingan -${rp(50000)}`);save();say('Terdaftar! Mancing sebanyaknya di hari lomba.');lombaPanel()}] as [string,()=>void]]:[]),
       ...(klaim?[['Ambil hadiah lomba',()=>{const p=u.lombaSkor,hadiah=p>=150?750000:p>=80?400000:p>=30?200000:50000,juara=p>=150?1:p>=80?2:p>=30?3:0;
         if(juara>0&&juara<=2)u.trofi++;u.lombaSkor=0;u.lombaBest=0;u.pmcLombaMinggu=-minggu;u.lombaMinggu=-minggu;s.money+=hadiah;s.earned+=hadiah;s.xp+=50;if(juara)s.p5.rep+=8;
         log(`Hadiah lomba pemancingan +${rp(hadiah)}`);save();say(juara?`Juara ${juara} lomba pemancingan! +${rp(hadiah)}${juara<=2?' dan trofi':''}.`:`Hadiah hiburan +${rp(hadiah)}.`);lombaPanel()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function panel(){
    if(!u.pmc)return sheet('Usaha pemancingan','Bangun kolam pemancingan besar di tepi danau Area Pemancingan. Pengunjung membayar tiket harian, sewa joran dan umpan; kamu menjaga stok ikan, fasilitas, dan karyawan.',
      [{label:`Bangun pemancingan kapasitas stok ${KAP[1]} ekor<br>${rp(HARGA[0])}`,off:s.money<HARGA[0],fn:()=>{if(spend(HARGA[0],'Bangun pemancingan')){u.pmc=1;u.pmcStok=60;s.p5.rep+=6;redo()}}}],
      [['Kembali',()=>{}]]);
    const laba=u.pmcPendapatan-u.pmcModal-u.pmcGajiTotal;
    sheet('Usaha pemancingan',
      `Level ${u.pmc} · tiket ${rp(tiket())} · stok ${u.pmcStok}/${KAP[u.pmc]} ekor · pengunjung hari ini ${u.pmcTamuHari} · penjaga ${u.pmcKaryawan}/3<br>`+
      `Fasilitas: ${FAS.filter(([k])=>u[k]).map(([,n])=>n).join(', ')||'belum ada'}<br>`+
      `<b>Pembukuan pemancingan</b> — pendapatan ${rp(u.pmcPendapatan)} · modal ${rp(u.pmcModal)} · gaji total ${rp(u.pmcGajiTotal)} · laba ${rp(laba)}<br>`+
      `<small>Buka 06.00–20.00. Stok habis = sepi. Lomba tiap hari ke-7. Rincian gabungan di Usaha → Pembukuan.</small>`,[],
      [['Tebar stok ikan',tebarPanel],['Fasilitas',fasPanel],['Karyawan penjaga',karyawanPanel],['Lomba mingguan',lombaPanel],
       ...(u.pmc<2?[[`Perbesar kolam stok ${KAP[2]} ekor ${rp(HARGA[1])} (tiket +${rp(10000)})`,()=>{if(spend(HARGA[1],'Perbesar pemancingan')){u.pmc=2;s.p5.rep+=5;redo()}}] as [string,()=>void]]:[])]);
  }
  // ---- tick: pengunjung, gaji, stok ----
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    const n=aktifTamu(),v=sc.cameras.main.worldView,near=Math.abs(PMC.x-v.centerX)<v.width+200&&Math.abs(PMC.y-v.centerY)<v.height+200;
    garis.clear();
    tamu.forEach((im,i)=>{const[x,y,arah]=SPOT[i];im.setVisible(i<n);if(i>=n||!near)return;
      const goyang=Math.sin(sc.time.now/500+i*1.9)*2;im.setY(y+goyang*.4);
      const ujungX=x+arah*46,ujungY=y-44+goyang,airX=x+arah*86,airY=y-14+Math.sin(sc.time.now/700+i)*2;
      garis.lineStyle(3,0x3a2a16).lineBetween(x+arah*10,y-34,ujungX,ujungY);
      garis.lineStyle(1.5,0xe8f4f8,.85).lineBetween(ujungX,ujungY,airX,airY);
      garis.fillStyle(0xc6452e).fillCircle(airX,airY,3.5);
      garis.lineStyle(1.5,0xffffff,.4).strokeCircle(airX,airY,7+Math.sin(sc.time.now/600+i)*2.5)});
    if(near)jaga.forEach((im,i)=>im.setY(PMC.y+64+Math.sin(sc.time.now/450+i*2)*2));
    if((clock+=dt)<1)return;clock=0;
    if(!u.pmc)return;
    if(!u.pmcHari){u.pmcHari=s.day;u.pmcLast=now();return}
    if(s.day-u.pmcHari>60)u.pmcHari=s.day-60;
    while(u.pmcHari<s.day){u.pmcHari++;u.pmcTamuHari=0;
      if(u.pmcKaryawan>0){const total=GAJI*u.pmcKaryawan;
        if(s.money>=total){s.money-=total;s.spent+=total;u.pmcGajiTotal+=total;log(`Gaji penjaga kolam -${rp(total)}`);say(`Gaji ${u.pmcKaryawan} penjaga pemancingan: -${rp(total)}.`)}
        else{u.pmcKaryawan=Math.max(0,u.pmcKaryawan-1);say('Uang tidak cukup untuk gaji, 1 penjaga pemancingan berhenti.');save();redo();return}}
      else if(u.pmcStok>0){u.pmcStok=Math.max(0,u.pmcStok-2)}
      save()}
    const h=s.minutes/60;
    if(u.pmcStok>0&&h>=6&&h<20){
      const gap=Math.max(26,95-FAS.filter(([k])=>u[k]).length*10-u.pmcKaryawan*9-(u.pmc>1?14:0)-(s.day%7===0?20:0));
      for(let i=0;now()-u.pmcLast>=gap;i++){
        if(i>=16){u.pmcLast=now();break}
        u.pmcLast+=gap;if(u.pmcStok<=0||Math.random()>.85)continue;
        let bayar=tiket(),rincian='tiket';
        if(Math.random()<.65){bayar+=15000;rincian+='+sewa joran'}
        if(Math.random()<.75){bayar+=10000;rincian+='+umpan'}
        if(u.pmcKopi&&Math.random()<.5){bayar+=8000;rincian+='+kopi'}
        u.pmcTamuHari++;earn(bayar,'Pemancingan: '+rincian);s.xp+=2;
        if(Math.random()<.55)u.pmcStok=Math.max(0,u.pmcStok-(Math.random()<.25?2:1));
        save();say(`Pengunjung pemancingan (${rincian}): +${rp(bayar)}. Stok ${u.pmcStok} ekor.`);
        if(u.pmcStok<=0)say('Stok ikan pemancingan habis! Tebar lagi agar pengunjung datang.');
      }
    }else u.pmcLast=now();
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(Math.hypot(x-PMC.x,y-PMC.y)<130)return{label:u.pmc?'Usaha pemancingan':'Bangun pemancingan',run:panel};
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    m.fillStyle=u.pmc?'#1f9ac8':'#9aa4ae';m.beginPath();m.arc((PMC.x-ox)*k,(PMC.y-oy)*k,4.5,0,7);m.fill();
  }
  return{find,tick,mini,panel};
}
