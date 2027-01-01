import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet as sheetRaw} from './p3';
const sheet=(t:string,sub:string,buttons:[string,()=>void][])=>sheetRaw(t,sub,[],buttons);
import {Save,storeSave} from './save';
import {tex,soft,material,facet,roofTiles,dab,windowPane} from './art';
import {DPR} from './hd';
import {LOTS,PINDAH,jumlahPindah,RUKO_PEMAIN,SUMUR_BOR,GARDU,JALAN_Y,JALAN_X} from './perluasan';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Distrik baru 1.35.0: perumahan + ruko tertata, lahan kosong, NPC pindah
// rumah & buka usaha sendiri, usaha ruko pemain, sumur bor, listrik masuk.
// 1.42: ruko desa, fasilitas, sumur bor, listrik semua sampai level 5.
// Harga=[bangun,ke Lv2,ke Lv3,ke Lv4,ke Lv5], tiap upgrade ~1,44-1,47x
// upgrade sebelumnya. Pendapatan memakai tabel MENURUN (diminishing) di
// bawah agar tidak linear meledak di level tinggi.
export const RUKO_HARGA=[2500000,4000000,6000000,8700000,12600000];
export const SUMUR_HARGA=[800000,1500000,2200000,3200000,4600000];
export const LISTRIK_HARGA=[2000000,3500000,5100000,7400000,10700000];
export const RUKO_UNIT=[0,2,4,6,8,10]; // unit per level ruko
export const FASILITAS=['parkir paving','papan menyala','toilet umum','gudang bersama','keamanan & CCTV'];
export const FASILITAS_HARGA=[600000,900000,1350000,1950000,2800000]; // ~1,44-1,5x per tahap
export const SEWA_UNIT=[0,58000,69000,78000,85000,90000]; // sewa dasar/unit/hari per level ruko, tambahan menurun
export const SEWA_FASILITAS=[0,4000,7000,9500,11500,13000]; // bonus/unit/hari kumulatif per level fasilitas
export const SEWA_LISTRIK=[0,6000,9000,11000,12500,13500]; // bonus/unit/hari kumulatif per level listrik
export const SUMUR_HARI=[0,35000,62000,84000,101000,114000]; // jual air/hari, tambahan menurun
export const LISTRIK_TAGIHAN=[0,25000,42000,56000,67000,76000]; // tagihan dasar/hari per level, tambahan menurun
export const PENYEWA=['Toko Sembako','Kedai Kopi','Laundry Kiloan','Bengkel Motor','Salon Kecantikan','Toko Elektronik','Warung Makan','Toko Pertanian','Jasa Fotokopi','Kedai Es & Roti'];
const NPC_PREMIUM=[1,1,1.08,1.14,1.19,1.23]; // usaha NPC pindah Lv1-5, diminishing
const npcLvl=(u:Save['usaha'],day:number,i:number)=>{const umur=Math.max(0,day-(u.desaBaruHari||day)-i*2);const skor=umur*2+(u.u5jual['pindah'+i]??0)*5;return skor>=280?5:skor>=150?4:skor>=70?3:skor>=25?2:1};
export function makeDesa3(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const u=s.usaha,save=()=>storeSave(s);
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const redo=(label='Membangun…')=>{save();muatLalu(label,()=>sc.scene.restart(s))};
  if(!u.desaBaruHari){u.desaBaruHari=s.day;save()}
  const nPindah=jumlahPindah(s);
  const terpakai=new Set(PINDAH.slice(0,nPindah).map(p=>p.lot));
  const papan=(x:number,y:number,t:string,bg='#5b381c')=>sc.add.text(x,y,t,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:bg,padding:{x:6,y:3},align:'center'}).setOrigin(.5).setDepth(y+40);
  // ---- lahan kosong: patok, tali batas, papan DIJUAL ----
  tex(sc,'lotkosong',300,190,c=>{
    soft(c,150,178,132,10);
    c.strokeStyle='#8d6a3a';c.lineWidth=3;c.setLineDash([12,8]);c.strokeRect(24,44,252,126);c.setLineDash([]);
    for(const[x,y]of[[24,44],[276,44],[24,170],[276,170],[150,44],[150,170]]){c.fillStyle='#7a4e28';c.fillRect(x-4,y-26,8,30);c.fillStyle='#d23b30';c.fillRect(x-4,y-26,8,8)}
    for(let i=0;i<26;i++)dab(c,40+(i*53)%220,60+(i*37)%100,9,5,i%3?'#5d8a3a':'#8cc24b',.8);
    c.fillStyle='#5b381c';c.fillRect(142,86,16,52);c.fillStyle='#f6e3b0';c.beginPath();c.roundRect(84,52,132,42,6);c.fill();
    c.strokeStyle='#5b381c';c.lineWidth=4;c.stroke();c.fillStyle='#8a2a1a';c.font='bold 19px Verdana';c.textAlign='center';c.fillText('LAHAN KOSONG',150,79);
  },DPR);
  for(const[l,i]of LOTS.map((l,i)=>[l,i] as const)){
    const milikPemain=l.x===RUKO_PEMAIN.x&&l.y===RUKO_PEMAIN.y;
    if(terpakai.has(i)||(i>=5&&i<=14)||i===21||(milikPemain&&u.rukoDesa))continue; // lot 5-14 + lot ruko 21: 11 usaha baru (usaha5, termasuk Depot Air Isi Ulang)
    sc.add.image(l.x,l.y+40,'lotkosong').setOrigin(.5,1).setDepth(l.y+40).setScale(1/DPR);
    papan(l.x,l.y+96,`${l.blok} • ${l.jenis==='ruko'?'lahan ruko':'lahan rumah'}`,'#2f5a44');
  }
  // ---- rumah + usaha NPC yang sudah pindah ----
  for(let i=0;i<nPindah;i++){
    const p=PINDAH[i],l=LOTS[p.lot];
    tex(sc,'pindah'+i,340,260,c=>{
      soft(c,170,246,152,13);
      c.fillStyle=p.warna;c.fillRect(34,104,272,132);material(c,34,104,272,132,l.jenis==='ruko'?'bata':'papan');facet(c,34,104,272,132);
      c.fillStyle='#c9b088';c.fillRect(26,230,288,12);
      roofTiles(c,14,46,312,66,p.atap);
      windowPane(c,52,132,46,54,p.atap+'99',true);windowPane(c,242,132,46,54,p.atap+'99',true);
      c.fillStyle='#6a4526';c.fillRect(146,166,48,70);material(c,146,166,48,70,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(186,204,4,0,7);c.fill();
      // etalase usaha + papan nama
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(44,74,252,36,6);c.fill();c.fillStyle='#f6e3b0';c.fillRect(49,79,242,26);
      c.fillStyle='#3d220d';c.font='bold 16px Verdana';c.textAlign='center';c.fillText(p.usaha.toUpperCase(),170,98,234);
      c.fillStyle='#2f5a44';c.fillRect(52,196,64,40);material(c,52,196,64,40,'kaca');
      for(let k=0;k<6;k++)dab(c,62+(k%3)*18,210+Math.floor(k/3)*16,6,5,['#e8b63a','#d4503c','#5aa7c9'][k%3]);
      c.fillStyle='#7a4e28';c.fillRect(228,208,58,28);for(let k=0;k<4;k++)dab(c,238+k*13,206,7,6,'#8cc24b');
      if(u.listrik){c.fillStyle='#ffd34d';c.beginPath();c.arc(170,128,7,0,7);c.fill();dab(c,170,128,20,12,'#ffd34d',.28)}
    },DPR);
    sc.add.image(l.x,l.y,'pindah'+i).setOrigin(.5,.97).setDepth(l.y).setScale(1/DPR);
    papan(l.x,l.y+26,`Rumah ${p.nama} · ${p.usaha} Lv${npcLvl(u,s.day,i)}/5`);
  }
  // ---- ruko pemain ----
  if(u.rukoDesa){
    const unit=RUKO_UNIT[Math.min(5,u.rukoDesa)];
    tex(sc,`rukodesa${u.rukoDesa}_${u.rukoDesaPenyewa}_${u.rukoDesaFasilitas}_${u.listrik}`,460,280,c=>{
      soft(c,230,266,214,13);
      c.fillStyle='#e8dcc8';c.fillRect(20,86,420,164);material(c,20,86,420,164,'bata');facet(c,20,86,420,164);
      c.fillStyle='#8d8779';c.fillRect(12,244,436,14);
      roofTiles(c,4,30,452,64,'#a03a2a');
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(70,52,320,38,6);c.fill();c.fillStyle='#f6e3b0';c.fillRect(75,57,310,28);
      c.fillStyle='#3d220d';c.font='bold 19px Verdana';c.textAlign='center';c.fillText(`RUKO SUKAMAJU LV${u.rukoDesa} • ${unit} UNIT`,230,79,300);
      for(let k=0;k<10;k++){
        const x=26+k*42,isi=k<u.rukoDesaPenyewa,ada=k<unit;
        c.fillStyle=ada?(isi?'#bfe0ea':'#5a6068'):'#9a938a';c.fillRect(x,140,36,104);material(c,x,140,36,104,ada?'kaca':'beton');
        c.fillStyle='#3d220d';c.font='bold 8px Verdana';c.fillText(ada?(isi?PENYEWA[k].split(' ')[0].toUpperCase():'KOSONG'):'BELUM',x+18,132,36);
        if(isi){for(let j=0;j<4;j++)dab(c,x+10+(j%2)*16,176+Math.floor(j/2)*30,6,6,['#e8b63a','#d4503c','#5aa7c9','#8cc24b'][j])}
        if(u.listrik&&isi){dab(c,x+18,150,16,8,'#ffd34d',.35)}
      }
      if(u.rukoDesaFasilitas>=1){c.fillStyle='#2f5a44';c.fillRect(16,252,428,8)} // parkir paving
      if(u.rukoDesaFasilitas>=2){c.fillStyle='#ffd34d';for(const x of[40,230,420]){c.beginPath();c.arc(x,112,6,0,7);c.fill()}} // papan menyala
      if(u.rukoDesaFasilitas>=3){c.fillStyle='#7a4e28';c.fillRect(150,252,68,16);c.fillStyle='#fff';c.font='bold 11px Verdana';c.fillText('TOILET',184,264)}
      if(u.rukoDesaFasilitas>=4){c.fillStyle='#8a6238';c.fillRect(226,250,86,20);material(c,226,250,86,20,'papan');c.fillStyle='#fff';c.font='bold 11px Verdana';c.fillText('GUDANG',269,264)}
      if(u.rukoDesaFasilitas>=5){c.fillStyle='#2b2b33';c.fillRect(24,96,10,34);c.beginPath();c.roundRect(18,86,26,14,4);c.fill();c.fillStyle='#ff5a4d';c.beginPath();c.arc(38,93,3.5,0,7);c.fill();
        c.fillStyle='#3a3f46';c.fillRect(398,252,44,18);c.fillStyle='#fff';c.font='bold 10px Verdana';c.fillText('SATPAM',420,265)}
    },DPR);
    sc.add.image(RUKO_PEMAIN.x,RUKO_PEMAIN.y,'rukodesa'+`${u.rukoDesa}_${u.rukoDesaPenyewa}_${u.rukoDesaFasilitas}_${u.listrik}`).setOrigin(.5,.97).setDepth(RUKO_PEMAIN.y).setScale(1/DPR);
    papan(RUKO_PEMAIN.x,RUKO_PEMAIN.y+84,'Ruko milikmu','#8a2a1a');
  }else papan(RUKO_PEMAIN.x,RUKO_PEMAIN.y+96,'Lahan ruko untukmu — buka panel Usaha','#8a2a1a');
  // ---- sumur bor ----
  if(u.sumurBor){
    tex(sc,'sumurbor'+u.sumurBor,200,190,c=>{
      soft(c,100,178,84,11);
      c.fillStyle='#8d8779';c.beginPath();c.roundRect(28,132,144,44,8);c.fill();material(c,28,132,144,44,'beton');
      c.fillStyle='#264a52';c.beginPath();c.ellipse(100,140,52,15,0,0,7);c.fill();
      c.fillStyle='#7fc4d8';c.beginPath();c.ellipse(100,137,44,11,0,0,7);c.fill();
      c.fillStyle='#2a7ac0';c.fillRect(88,44,24,96);material(c,88,44,24,96,'beton');
      c.fillStyle='#1d5a8a';c.fillRect(78,34,44,16);
      c.strokeStyle='#5a6068';c.lineWidth=7;c.beginPath();c.moveTo(112,58);c.quadraticCurveTo(158,66,158,104);c.stroke();
      for(let i=0;i<8;i++)dab(c,158,112+i*8,3,5,'#7fc4d8',.8);
      for(let i=0;i<u.sumurBor;i++){c.fillStyle='#3a9ad0';c.beginPath();c.roundRect(24+i*30,148,22,28,5);c.fill();c.fillStyle='#fff';c.fillRect(30+i*30,154,10,4)}
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(34,4,132,30,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(38,8,124,22);
      c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('SUMUR BOR LV'+u.sumurBor,100,24,118);
    },DPR);
    sc.add.image(SUMUR_BOR.x,SUMUR_BOR.y,'sumurbor'+u.sumurBor).setOrigin(.5,.97).setDepth(SUMUR_BOR.y).setScale(1/DPR);
  }else papan(SUMUR_BOR.x,SUMUR_BOR.y,'Titik sumur bor desa','#1d5a8a');
  // ---- listrik: gardu + tiang + kabel + lampu ----
  if(u.listrik){
    tex(sc,'gardu'+u.listrik,260,220,c=>{
      soft(c,130,208,112,12);
      c.fillStyle='#c9d4d8';c.fillRect(38,92,184,108);material(c,38,92,184,108,'beton');facet(c,38,92,184,108);
      roofTiles(c,22,44,216,56,'#2f5a8a');
      for(const x of[62,112,162]){c.fillStyle='#3a3f44';c.fillRect(x,118,34,58);c.fillStyle='#ffd34d';c.beginPath();c.arc(x+17,132,5,0,7);c.fill();
        c.strokeStyle='#8d9298';c.lineWidth=3;for(let y=146;y<170;y+=8){c.beginPath();c.moveTo(x+5,y);c.lineTo(x+29,y);c.stroke()}}
      c.fillStyle='#d23b30';c.beginPath();c.moveTo(130,58);c.lineTo(112,96);c.lineTo(128,96);c.lineTo(116,124);c.lineTo(148,86);c.lineTo(132,86);c.lineTo(144,58);c.closePath();c.fill();
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(48,66,164,30,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(52,70,156,22);
      c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('GARDU LISTRIK LV'+u.listrik,130,86,150);
    },DPR);
    sc.add.image(GARDU.x,GARDU.y,'gardu'+u.listrik).setOrigin(.5,.97).setDepth(GARDU.y).setScale(1/DPR);
    tex(sc,'tianglistrik',70,190,c=>{
      soft(c,35,182,26,6);c.fillStyle='#6a6a72';c.fillRect(31,26,8,156);material(c,31,26,8,156,'beton');
      c.fillStyle='#5a5a62';c.fillRect(4,34,62,8);
      for(const x of[10,35,60]){c.fillStyle='#dfe8ec';c.beginPath();c.arc(x,32,5,0,7);c.fill()}
      c.strokeStyle='#3a3f44';c.lineWidth=4;c.beginPath();c.moveTo(35,52);c.quadraticCurveTo(58,62,58,84);c.stroke();
      c.fillStyle='#ffd34d';c.beginPath();c.arc(58,90,8,0,7);c.fill();dab(c,58,90,22,13,'#ffd34d',.3);
    },DPR);
    // kabel dipecah per segmen agar culling bekerja (1.40 anti-lag)
    for(const y of JALAN_Y)for(let x0=357;x0<3522;x0+=600){const kabel=sc.add.graphics().setDepth(3);kabel.lineStyle(3,0x2a2e33,.85);kabel.beginPath();
      for(let x=x0;x<=Math.min(3522,x0+600);x+=300){const yy=y-150+Math.sin(x/300)*10;x===x0?kabel.moveTo(x,yy):kabel.lineTo(x,yy)}kabel.strokePath()}
    for(const x of JALAN_X)for(let y0=3950;y0<7030;y0+=600){const kabel=sc.add.graphics().setDepth(3);kabel.lineStyle(3,0x2a2e33,.85);kabel.beginPath();
      for(let y=y0;y<=Math.min(7030,y0+600);y+=300){const xx=x-58+Math.sin(y/300)*8;y===y0?kabel.moveTo(xx,y):kabel.lineTo(xx,y)}kabel.strokePath()}
    for(const y of JALAN_Y)for(const x of JALAN_X)
      sc.add.image(x-58,y,'tianglistrik').setOrigin(.5,.97).setDepth(y).setScale(1/DPR);
  }else papan(GARDU.x,GARDU.y,'Rencana gardu listrik desa','#2f5a8a');
  // pohon taman tertata (bebas lot/jalan)
  tex(sc,'pohontaman',150,190,c=>{
    soft(c,75,180,52,9);c.fillStyle='#6a4526';c.fillRect(68,118,14,62);material(c,68,118,14,62,'papan');
    for(const[x,y,r,col]of[[75,74,52,'#2f6a26'],[44,98,34,'#3f7a2e'],[106,98,34,'#4f8633'],[75,44,36,'#5d9a3a']] as [number,number,number,string][]){
      c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
    for(let i=0;i<22;i++)dab(c,34+(i*37)%84,30+(i*53)%92,7,5,i%3?'#8cc24b':'#ffd23f',.75);
  },DPR);
  for(const y of[4250,4850,5450,6050,6650,7250])for(const x of[2080,2320])
    sc.add.image(x,y,'pohontaman').setOrigin(.5,.97).setDepth(y).setScale(1/DPR);
  const spend=(n:number,why:string,modal:'rukoDesaModal'|'sumurBorModal'|'listrikModal')=>{
    if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u[modal]+=n;log(`${why} -${rp(n)}`);return true};
  const sewaHarian=()=>u.rukoDesaPenyewa*(SEWA_UNIT[Math.min(5,u.rukoDesa)]+SEWA_FASILITAS[Math.min(5,u.rukoDesaFasilitas)]+SEWA_LISTRIK[Math.min(5,u.listrik)]);
  function panel(){
    const unit=RUKO_UNIT[Math.min(5,u.rukoDesa)];
    sheet('Perumahan, Ruko, Sumur Bor & Listrik',`
      <p>Desa kini <b>2x lebih besar</b>: perumahan + ruko tertata grid jalan di selatan, ${LOTS.length-nPindah-1} lahan kosong tersisa (+1 lahan ruko untukmu). Warga pindah bertahap: <b>${nPindah}/${PINDAH.length}</b> sudah pindah rumah & buka usaha sendiri${nPindah<PINDAH.length?` — berikutnya ${PINDAH[nPindah].nama} (${PINDAH[nPindah].usaha}) sekitar hari ${u.desaBaruHari+nPindah*2}`:' — semua sudah pindah'}.</p>
      <p><b>Ruko Sukamaju</b> ${u.rukoDesa?`Lv${u.rukoDesa}/5 • ${unit} unit • penyewa ${u.rukoDesaPenyewa}/${unit} • sewa ${rp(sewaHarian())}/hari (rawat 8%) • fasilitas Lv${u.rukoDesaFasilitas}/5${u.rukoDesaFasilitas?` (${FASILITAS.slice(0,u.rukoDesaFasilitas).join(', ')})`:''}`:'belum dibangun di lahan ruko blok F2, bisa naik sampai Lv5 (10 unit)'}<br>
      <b>Sumur bor</b> ${u.sumurBor?`Lv${u.sumurBor}/5 • jual air ${rp(SUMUR_HARI[Math.min(5,u.sumurBor)])}/hari + irigasi sawah/kebun`:'belum ada, bisa naik sampai Lv5'} • <b>Listrik</b> ${u.listrik?`Lv${u.listrik}/5 • tagihan dasar ${rp(LISTRIK_TAGIHAN[Math.min(5,u.listrik)])}/hari + per penyewa, tertagih ${rp(u.listrikTagihan)}`:'belum masuk desa, bisa naik sampai Lv5'}<br>
      <small>Semua bisa level 5; tambahan pendapatan tiap level menurun (anti-inflasi), biaya upgrade naik ~1,44x per tahap.</small></p>`,[
      ...(u.rukoDesa<5?[[`${u.rukoDesa?'Upgrade':'Bangun'} ruko Lv${u.rukoDesa+1} (${RUKO_UNIT[u.rukoDesa+1]} unit) — ${rp(RUKO_HARGA[u.rukoDesa])}`,()=>{
        if(spend(RUKO_HARGA[u.rukoDesa],'Bangun ruko desa','rukoDesaModal')){u.rukoDesa++;u.rukoDesaPenyewa=Math.min(RUKO_UNIT[u.rukoDesa],u.rukoDesaPenyewa+1);say(u.rukoDesa===1?'Ruko Sukamaju berdiri! Penyewa pertama masuk.':`Ruko naik Lv${u.rukoDesa}, unit bertambah jadi ${RUKO_UNIT[u.rukoDesa]}.`);redo()}}] as [string,()=>void]]:[]),
      ...(u.rukoDesa&&u.rukoDesaPenyewa<unit?[[`Cari penyewa baru (promosi ${rp(120000+u.rukoDesaPenyewa*30000)})`,()=>{
        if(spend(120000+u.rukoDesaPenyewa*30000,'Promosi ruko','rukoDesaModal')){u.rukoDesaPenyewa++;say(`${PENYEWA[u.rukoDesaPenyewa-1]} menyewa unit ruko!`);redo()}}] as [string,()=>void]]:[]),
      ...(u.rukoDesa&&u.rukoDesaFasilitas<5?[[`Fasilitas ruko Lv${u.rukoDesaFasilitas+1}: ${FASILITAS[u.rukoDesaFasilitas]} — ${rp(FASILITAS_HARGA[u.rukoDesaFasilitas])} (sewa +${rp(SEWA_FASILITAS[u.rukoDesaFasilitas+1]-SEWA_FASILITAS[u.rukoDesaFasilitas])}/unit/hari)`,()=>{
        if(spend(FASILITAS_HARGA[u.rukoDesaFasilitas],'Fasilitas ruko','rukoDesaModal')){u.rukoDesaFasilitas++;say(`Fasilitas ${FASILITAS[u.rukoDesaFasilitas-1]} jadi, sewa naik.`);redo()}}] as [string,()=>void]]:[]),
      ...(u.sumurBor<5?[[`${u.sumurBor?'Upgrade':'Bor'} sumur Lv${u.sumurBor+1} — ${rp(SUMUR_HARGA[u.sumurBor])} (jual air ${rp(SUMUR_HARI[u.sumurBor+1])}/hari)`,()=>{
        if(spend(SUMUR_HARGA[u.sumurBor],'Sumur bor','sumurBorModal')){u.sumurBor++;say('Sumur bor mengalir deras!');redo()}}] as [string,()=>void]]:[]),
      ...(u.listrik<5?[[`${u.listrik?'Upgrade jaringan':'Listrik masuk desa'} Lv${u.listrik+1} — ${rp(LISTRIK_HARGA[u.listrik])} (sewa ruko +${rp(SEWA_LISTRIK[u.listrik+1]-SEWA_LISTRIK[u.listrik])}/unit/hari)`,()=>{
        if(spend(LISTRIK_HARGA[u.listrik],'Listrik desa','listrikModal')){u.listrik++;say('Listrik menyala di perumahan & ruko baru!');redo()}}] as [string,()=>void]]:[]),
      ...(u.listrik&&u.listrikTagihan>0?[[`Bayar tagihan listrik ${rp(u.listrikTagihan)}`,()=>{
        if(s.money<u.listrikTagihan){say('Uang kurang untuk tagihan.');return}
        s.money-=u.listrikTagihan;s.spent+=u.listrikTagihan;log(`Tagihan listrik -${rp(u.listrikTagihan)}`);u.listrikTagihan=0;save();say('Tagihan listrik lunas.');panel()}] as [string,()=>void]]:[]),
      ]);
  }
  function find(px:number,py:number){
    for(let i=0;i<nPindah;i++){const l=LOTS[PINDAH[i].lot];
      if(Math.abs(px-l.x)<210&&py>l.y-260&&py<l.y+90)return{label:PINDAH[i].usaha,run:()=>panelNpc(i)}}
    if(Math.abs(px-RUKO_PEMAIN.x)<240&&py>RUKO_PEMAIN.y-300&&py<RUKO_PEMAIN.y+90)
      return{label:u.rukoDesa?'Ruko Sukamaju':'Lahan ruko',run:panel};
    if(Math.abs(px-SUMUR_BOR.x)<150&&Math.abs(py-SUMUR_BOR.y)<170)
      return{label:u.sumurBor?'Sumur bor':'Titik sumur bor',run:()=>panelSumur()};
    if(Math.abs(px-GARDU.x)<170&&Math.abs(py-GARDU.y)<190)
      return{label:u.listrik?'Gardu listrik':'Rencana gardu listrik',run:panel};
    for(const[l,i]of LOTS.map((l,i)=>[l,i] as const))
      if(!terpakai.has(i)&&!(i>=5&&i<=14)&&Math.abs(px-l.x)<210&&py>l.y-260&&py<l.y+110)
        return{label:l.blok,run:()=>sheet(l.blok,`<p>Lahan kosong ${l.jenis==='ruko'?'ruko':'perumahan'} tertata, siap dibangun. Warga akan pindah & membuka usaha di lahan seperti ini bertahap (${nPindah}/${PINDAH.length} sudah pindah).</p>`,[])};
    return null;
  }
  function panelNpc(i:number){
    const p=PINDAH[i],sudah=u.servisHari['pindah'+i]===s.day,lvl=npcLvl(u,s.day,i),harga=Math.round(p.harga*NPC_PREMIUM[lvl]/500)*500;
    sheet(p.usaha,`<p>${p.nama} sudah pindah rumah ke perumahan baru dan membuka usaha sendiri di sini. Usaha level <b>${lvl}/5</b> — naik sendiri seiring umur usaha dan pelanggan (ambang skor 25/70/150/280), harga layanan premium maks +23%.</p>
      <p>Layanan: <b>${p.layanan}</b> — ${rp(harga)}${sudah?' (sudah dipakai hari ini)':''}</p>`,[
      ...(!sudah?[[`${p.layanan} — ${rp(harga)}`,()=>{
        if(s.money<harga){say('Uang kurang.');return}
        s.money-=harga;s.spent+=harga;u.u5jual['pindah'+i]=(u.u5jual['pindah'+i]??0)+1;u.servisHari['pindah'+i]=s.day;
        if(p.hasil==='tidur'){s.hp=100;s.stamina=100;s.minutes=360;s.day++;say('Menginap nyaman, badan segar pagi ini.')}
        else if(p.hasil==='sehat'){s.hp=Math.min(100,s.hp+35);s.stamina=Math.min(100,s.stamina+20);say('Badan diperiksa, vitamin diminum. Sehat!')}
        else if(p.hasil==='kenyang'){s.food=Math.min(100,s.food+40);s.water=Math.min(100,s.water+35);say('Teh kebun + gorengan hangat. Kenyang!')}
        else if(p.hasil==='besi'){s.inv['Besi']=(s.inv['Besi']??0)+2;say('Dapat 2 Besi dari toko material.')}
        else if(p.hasil==='wisata'){s.xp+=40;say('Wisata desa seru! +40 XP, reputasi naik.')}
        else{s.xp+=25;say('Layanan selesai. +25 XP.')}
        log(`${p.layanan} -${rp(harga)}`);save();panelNpc(i)}] as [string,()=>void]]:[]),
      ]);
  }
  function panelSumur(){
    sheet('Sumur Bor Desa',u.sumurBor?`<p>Sumur bor Lv${u.sumurBor}/5: jual air ${rp(SUMUR_HARI[Math.min(5,u.sumurBor)])}/hari, air bersih untuk warga, irigasi sawah/kebun, dan jual galon. Pendapatan tercatat ${rp(u.sumurBorPendapatan)}.</p>`
      :'<p>Titik bor di taman sungai. Bangun sumur bor lewat panel Usaha → Perumahan, Ruko, Sumur Bor & Listrik.</p>',[
      ...(u.sumurBor?[['Minum & isi botol (gratis)',()=>{s.water=100;s.stamina=Math.min(100,s.stamina+25);save();say('Air sumur bor segar. Haus hilang!');panelSumur()}] as [string,()=>void],
        ['Siram irigasi sawah & kebun',()=>{s.xp+=15;save();say('Irigasi mengalir ke sawah & kebun. Tanaman segar! +15 XP');panelSumur()}] as [string,()=>void]]:[]),
      ]);
  }
  let lastDay=s.day,lastPindah=nPindah;
  function tick(){
    if(s.day===lastDay)return;const days=s.day-lastDay;lastDay=s.day;
    for(let d=0;d<days;d++){
      if(u.rukoDesa&&u.rukoDesaPenyewa&&u.rukoDesaHari<s.day){
        u.rukoDesaHari=s.day;const sewa=sewaHarian(),rawat=Math.round(sewa*.08);
        s.money+=sewa-rawat;s.earned+=sewa;u.rukoDesaPendapatan+=sewa;
        log(`Sewa ruko +${rp(sewa)} (rawat -${rp(rawat)})`);
        if(u.rukoDesaPenyewa<RUKO_UNIT[Math.min(5,u.rukoDesa)]&&Math.random()<.35){u.rukoDesaPenyewa++;log(`Penyewa ruko baru: ${PENYEWA[u.rukoDesaPenyewa-1]}`)}
      }
      if(u.sumurBor){const jual=SUMUR_HARI[Math.min(5,u.sumurBor)];s.money+=jual;s.earned+=jual;u.sumurBorPendapatan+=jual;log(`Jual air galon +${rp(jual)}`)}
      if(u.listrik&&u.listrikHari<s.day){u.listrikHari=s.day;u.listrikTagihan+=LISTRIK_TAGIHAN[Math.min(5,u.listrik)]+(u.rukoDesaPenyewa*5000);
        if(u.listrikTagihan>300000)say('Tagihan listrik menumpuk! Bayar di panel Usaha agar tidak diputus.')}
    }
    const now=jumlahPindah(s);
    if(now>lastPindah){lastPindah=now;say(`${PINDAH[now-1].nama} pindah ke perumahan baru & membuka ${PINDAH[now-1].usaha}! (muncul penuh saat masuk ulang)`)}
    save();
  }
  const mini=(m:CanvasRenderingContext2D,ox:number,oy:number,k:number)=>{
    const dot=(x:number,y:number,col:string,r=3)=>{m.fillStyle=col;m.beginPath();m.arc((x-ox)*k,(y-oy)*k,r,0,7);m.fill()};
    for(let i=0;i<nPindah;i++){const l=LOTS[PINDAH[i].lot];dot(l.x,l.y,'#f6e3b0')}
    if(u.rukoDesa)dot(RUKO_PEMAIN.x,RUKO_PEMAIN.y,'#ffd34d',4);
    if(u.sumurBor)dot(SUMUR_BOR.x,SUMUR_BOR.y,'#5aa7d0',3.5);
    if(u.listrik)dot(GARDU.x,GARDU.y,'#ffe27a',3.5);
  };
  return{panel,find,tick,mini};
}
export type Desa3=ReturnType<typeof makeDesa3>;
