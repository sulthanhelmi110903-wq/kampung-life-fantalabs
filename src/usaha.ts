import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {items} from './items';
import {resep,bahan,bisa} from './resep';
import {Save,storeSave} from './save';
import {tex,dab,soft,material,facet,hero} from './art';
import {DPR} from './hd';
import {season} from './kalender';
import {panelKaryawan,panelSemuaKaryawan,asistenAda,tugasAktif} from './karyawan';
import {panelPekerja} from './pekerja';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
export const CABANG=[{n:'Cabang Pasar',x:1490,y:690,harga:800000},{n:'Cabang Terminal',x:1420,y:2880,harga:1200000},{n:'Cabang Lapangan',x:570,y:2130,harga:1000000}];
export const TOWER={x:1820,y:2620};
export const CABANG_KOTA={x:5050,y:1300};
// 1.42 level 5: manfaat diminishing (kenaikan tiap level makin kecil), premium
// harga kota kumulatif maks +28%, royalti waralaba marginal menurun + biaya
// kemitraan naik per gerai agar tidak inflasi jangka panjang.
const WARUNG_HARGA=[0,1600000,2300000,3300000,4800000]; // ke Lv2..5, moderat
const WARUNG_SALURAN=[0,0,.35,.6,.8,.95],WARUNG_PREMIUM=[1,1,1.08,1.14,1.19,1.23]; // diminishing, maks +23%
const CABANG_KOTA_HARGA=[2500000,3400000,4300000,5200000,6100000];
const KOTA_SALURAN=[0,1.6,2.45,3.1,3.6,4]; // saluran efektif, bukan x2 linear
const KOTA_HARGA_F=[1,1.12,1.2,1.24,1.27,1.28];
const KOTA_SKALA=[0,1.12,1.22,1.3,1.36,1.4];
const WARALABA_HARGA=[1000000,1250000,1500000,1750000,2000000];
const WARALABA_ROYALTI=[0,90000,172000,244000,306000,356000]; // kotor kumulatif/hari
const WARALABA_RAWAT=[0,0,4000,9000,15000,22000]; // biaya kemitraan/hari
const waralabaBersih=(n:number)=>WARALABA_ROYALTI[n]-WARALABA_RAWAT[n];
const bintang=(n:number)=>'★'.repeat(n);
const MUSIMAN:Record<string,[string,string]>={Kemarau:['rujak','teh'],Hujan:['kolak','kopi']};
// Harga dinamis: stok menipis naik, stok melimpah turun, akhir pekan/festival
// dan musim hujan (makanan/minuman hangat) naik. Dipakai warung utama & cabang.
export const hargaDinamis=(s:Save,k:string)=>{
  const stok=s.p5.shop[k]??0;let f=1;
  if(stok<=3)f+=.2;else if(stok>=30)f-=.1;
  if(s.day%7===0)f+=.15;
  if(season(s.day)==='Hujan'&&(items[k].food||items[k].water))f+=.1;
  return Math.round(f*100)/100;
};
export const NAMA_LANGGANAN=['Bu Tini','Pak Haji Rahman','Mbak Dewi','Mas Budi','Bu Lastri','Pak Darto','Mbak Sari','Mas Andi','Bu Ratna','Pak Joko','Mbak Wulan','Mas Dedi','Bu Aminah','Pak Tarman','Mbak Rina','Mas Galih','Bu Juminten','Pak Bambang','Mbak Lilis','Mas Rudi'];
const TOWER_HARGA=[700000,1050000,1500000,1950000,2400000];
const TOWER_GAP=[0,240,170,130,105,88]; // menit antar pesanan, lantai 88
const TOWER_PREMIUM=[1,1,1.05,1.1,1.14,1.17]; // harga online, maks +17%
const TOWER_ONGKIR=[0,10000,12000,14000,15000,16000];
const TOWER_TINGGI=[0,175,225,265,295,320];
const MENU=['nasgor','pepes','kolak','rujak','ikanbakar','nasi','gorengan','teh','kopi'];
// Ide 4 warung berkembang + Ide 9 internet desa.
export function makeUsaha(sc:Phaser.Scene,s:Save,say:(t:string)=>void,extra:[string,()=>void][]=[]){
  const u=s.usaha,q=s.p5,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const log=(t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
  const spend=(n:number,why:string)=>{if(s.money<n){say('Uang kurang.');return false}s.money-=n;s.spent+=n;u.modal+=n;log(`${why} -${rp(n)}`);return true};
  const earn=(n:number,why:string)=>{s.money+=n;s.earned+=n;u.pendapatan+=n;log(`${why} +${rp(n)}`)};
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  const warungAda=()=>q.b.includes('warung');
  const warungLvl=()=>warungAda()?Math.max(1,Math.min(5,u.warungLvl||1)):0;
  const kapasitas=()=>2+u.cabang*2+[0,2,3,4,4,5][u.cabangKota];
  const sinyal=()=>['Tidak ada sinyal','Sinyal lemah 3G','Sinyal kuat 4G','Sinyal penuh 4G+','Sinyal 5G','Sinyal 5G penuh'][u.tower];
  // ---- visual cabang: lapak tenda bergaris + papan nama ----
  tex(sc,'lapak',220,170,c=>{
    soft(c,110,158,92,12);
    c.fillStyle='#6a4526';c.fillRect(28,86,7,66);c.fillRect(185,86,7,66);
    for(let i=0;i<10;i++){c.fillStyle=i%2?'#fbf6e4':'#c6452e';c.beginPath();c.moveTo(14+i*20,88);c.lineTo(34+i*20,88);c.lineTo(26+i*20,52);c.lineTo(6+i*20,52);c.closePath();c.fill();dab(c,24+i*20,88,10,5,i%2?'#fbf6e4':'#c6452e')}
    c.fillStyle='#7a4e28';c.fillRect(34,118,152,34);material(c,34,118,152,34,'papan');facet(c,34,118,152,34);c.fillStyle='#96683a';c.fillRect(30,110,160,10);
    for(let i=0;i<14;i++){c.fillStyle=['#e8b63a','#4f9a4a','#d4503c','#5aa7c9'][i%4];c.fillRect(42+i*10.5,94,8,15);c.fillStyle='#fff7';c.fillRect(43+i*10.5,94,2,13)}
    c.fillStyle='#4d2f17';c.beginPath();c.roundRect(48,18,124,28,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(52,22,116,20);
    c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('CABANG WARUNG',110,37,112);
  });
  CABANG.forEach((c,i)=>{if(u.cabang>i)sc.add.image(c.x,c.y,'lapak').setOrigin(.5,.94).setDepth(c.y)});
  if(u.cabangKota){sc.add.image(CABANG_KOTA.x,CABANG_KOTA.y,'lapak').setOrigin(.5,.94).setDepth(CABANG_KOTA.y).setScale(KOTA_SKALA[u.cabangKota]);
    sc.add.text(CABANG_KOTA.x,CABANG_KOTA.y+26,`WARUNG KOTA ${s.name.replace(/[<&]/g,'')}  ${bintang(u.cabangKota)} level ${u.cabangKota}/5`,{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3}}).setOrigin(.5).setDepth(CABANG_KOTA.y+40)}
  // ---- visual karyawan: clone rig NPC Claude awal (hero), sama seperti warga ----
  tex(sc,'karyawan',96,126,c=>hero(c,0,0,'#2f8a4a','#3a3f6a','',2),DPR);
  const staf:Phaser.GameObjects.Image[]=[];
  const posStaf=(i:number):[number,number]=>i<2?[2430+i*110,2705]:[CABANG[Math.min(u.cabang-1,Math.floor((i-2)/2))]?.x??2495,CABANG[Math.min(u.cabang-1,Math.floor((i-2)/2))]?.y??2665];
  for(let i=0;i<u.karyawan;i++){const[x,y]=posStaf(i);staf.push(sc.add.image(x+(i%2?34:-34),y,'karyawan').setOrigin(.5,.91).setScale(1/DPR).setDepth(y+2))}
  // ---- visual tower sinyal di bukit ----
  const g=sc.add.graphics().setDepth(TOWER.y);
  const drawTower=()=>{
    g.clear();const{x,y}=TOWER,h=TOWER_TINGGI[u.tower]||120;
    if(!u.tower){g.fillStyle(0x12200a,.25).fillEllipse(x+10,y+4,96,16,10);g.fillStyle(0x8d8779).fillEllipse(x,y-4,92,26,10);g.fillStyle(0x6a4526).fillRect(x-3,y-42,6,40);g.fillStyle(0xc6452e).fillTriangle(x+3,y-42,x+30,y-34,x+3,y-26);return}
    g.fillStyle(0x12200a,.25).fillEllipse(x+14,y+4,90,16,10);
    g.fillStyle(0x8d8779).fillRect(x-34,y-12,68,12);
    g.lineStyle(5,0x5a6068);
    g.lineBetween(x-26,y-10,x-7,y-h);g.lineBetween(x+26,y-10,x+7,y-h);
    g.lineStyle(3,0x767e88);
    for(let i=0;i<6;i++){const t=i/6,t2=(i+1)/6;g.lineBetween(x-26+19*t,y-10-(h-10)*t,x+26-19*t2,y-10-(h-10)*t2);g.lineBetween(x+26-19*t,y-10-(h-10)*t,x-26+19*t2,y-10-(h-10)*t2)}
    g.fillStyle(0xd8dee6).fillRect(x-16,y-h-26,32,30);
    g.lineStyle(2,0x5a6068).strokeRect(x-16,y-h-26,32,30);
    if(u.tower>=2){g.fillStyle(0xc8d2dc).fillEllipse(x+30,y-h-8,34,22,10);g.lineStyle(3,0x5a6068).lineBetween(x+14,y-h-8,x+30,y-h-8)}
    if(u.tower>=3){g.fillStyle(0xe8eef4).fillEllipse(x-32,y-h-16,30,19,10)}
    if(u.tower>=4){g.fillStyle(0xd8dee6).fillRect(x-24,y-h+34,48,20);g.lineStyle(2,0x5a6068).strokeRect(x-24,y-h+34,48,20)}
    if(u.tower>=5){g.lineStyle(3,0x6cc8f5,.85).strokeCircle(x,y-h-40,30)}
    g.lineStyle(3,0x5a6068).lineBetween(x,y-h-26,x,y-h-52);
  };
  drawTower();
  const lampu=sc.add.circle(TOWER.x,TOWER.y-TOWER_TINGGI[u.tower]-56,6,0xff3b30).setDepth(TOWER.y+3).setVisible(u.tower>0);
  const label=sc.add.text(TOWER.x,TOWER.y+22,u.tower?`TOWER SINYAL ${bintang(u.tower)} level ${u.tower}/5`:'BUKIT · LAHAN TOWER',{fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3}}).setOrigin(.5).setDepth(TOWER.y+40);
  label.setVisible(true);
  // gelombang sinyal berdenyut
  const gelombang=[0,1,2].map(i=>sc.add.circle(TOWER.x,TOWER.y-TOWER_TINGGI[u.tower]-40,20,0x000000,0).setStrokeStyle(3,0x6cc8f5,.8).setDepth(TOWER.y+2).setVisible(u.tower>0));
  // ---- panel ----
  function menuSendiri(){
    const cells=MENU.map(k=>{const aktif=u.menu.includes(k),resepAda=!!resep[k];
      return{k,label:`${aktif?'★ ':''}${items[k].n}<br>${rp((items[k].sell??items[k].buy!)*u.harga/100)}${resepAda?`<br><small>${bahan(k)}</small>`:''}<br>${aktif?'di menu · ketuk lepas':'ketuk masukkan menu'}`,fn:()=>{
        if(aktif)u.menu=u.menu.filter(m=>m!==k);
        else if(u.menu.length>=6)return say('Menu penuh, maksimal 6 hidangan.');
        else u.menu.push(k);
        save();menuSendiri()}}});
    sheet('Menu sendiri',`Menu aktif ${u.menu.length}/6 · harga ${u.harga}% dari harga dasar. Hidangan menu terjual lebih cepat di warung & cabang.<br>Musim ${season(s.day)}: menu musiman ${u.menuMusim?items[u.menuMusim].n:'belum dipilih'} (pilihan musim ini: ${MUSIMAN[season(s.day)].map(k=>items[k].n).join(' / ')}) terjual paling laris, harga +40%.`,cells,
      [[`Menu musiman musim ${season(s.day)}: ${u.menuMusim?items[u.menuMusim].n:'belum dipilih'} (ketuk ganti)`,()=>{const opsi=MUSIMAN[season(s.day)];u.menuMusim=u.menuMusim===opsi[0]?opsi[1]:opsi[0];save();say(`Menu musiman: ${items[u.menuMusim].n}. Laris +40% harga selama musim ${season(s.day)}.`);menuSendiri()}],
       [`Harga: ${u.harga}% (ketuk ganti)`,()=>{u.harga=u.harga>=150?90:u.harga===90?100:u.harga===100?120:150;save();menuSendiri()}],
       ['Masak menu ke stok warung',masakMenu],['Kembali',warungPanel]]);
  }
  const maksMasak=(k:string)=>Math.min(...resep[k].map(([b,n])=>Math.floor(has(b)/n)));
  function masakMenu(){
    const bisaMasak=u.menu.filter(k=>resep[k]&&bisa(s.inv,k));
    if(!bisaMasak.length)return say('Belum ada bahan untuk hidangan menu. Kumpulkan bahan resep dulu.');
    sheet('Masak menu','Pilih hidangan, lalu jumlahnya. Hasil masuk stok warung, siap dijual.',
      bisaMasak.map(k=>({k,label:`${items[k].n}<br><small>${bahan(k)} / porsi · bisa masak maks ${maksMasak(k)}</small>`,fn:()=>jumlahMasak(k)})),
      [['Kembali',menuSendiri]]);
  }
  function jumlahMasak(k:string){
    const maks=maksMasak(k),pilihan=[...new Set([1,5,10,maks])].filter(n=>n>0&&n<=maks);
    if(!pilihan.length)return masakMenu();
    sheet(`Masak ${items[k].n}`,`Bahan per porsi: ${bahan(k)}<br>Maksimal ${maks} porsi dari bahan di Tas.`,
      pilihan.map(n=>({k,label:`Masak x${n}<br><small>pakai ${resep[k].map(([b,m])=>items[b].n+' '+(m*n)).join(', ')}</small>`,fn:()=>{
        if(maksMasak(k)<n)return say('Bahan tidak cukup untuk jumlah itu.');
        for(const[b,m]of resep[k]){s.inv[b]-=m*n;if(s.inv[b]<=0)delete s.inv[b]}
        q.shop[k]=(q.shop[k]??0)+n;s.xp+=2*n;save();say(`${items[k].n} x${n} masuk stok warung.`);masakMenu()}})),
      [['Kembali',masakMenu]]);
  }
  const karyawanPanel=()=>panelKaryawan(sc,s,say,'warung',redo,warungPanel);
  function stokPanel(){
    const contoh=['nasi','teh','kopi','gorengan'].map(k=>`${items[k].n} stok ${q.shop[k]??0} harga dinamis x${hargaDinamis(s,k).toFixed(2)}`).join(' · ');
    sheet('Stok otomatis, harga dinamis & langganan',
      `Stok otomatis: <b>${u.stokAuto?'AKTIF':'nonaktif'}</b> — tiap pagi stok pokok (nasi, gorengan, teh, kopi) diisi sampai target ${u.stokTarget}/jenis, dibeli dari kas usaha.<br>`+
      `Harga dinamis sekarang: ${contoh}.<br><small>Stok menipis harga +20%, stok melimpah -10%, akhir pekan/festival +15%, musim hujan makanan/minuman +10%.</small><br>`+
      `Pelanggan langganan: <b>${u.langganan} orang</b> · poin langganan ${u.langgananPoin}${u.langganan?` · ${NAMA_LANGGANAN.slice(0,Math.min(u.langganan,NAMA_LANGGANAN.length)).join(', ')}`:''}<br>`+
      `<small>Langganan datang tiap pagi membeli dengan diskon 10%, poin bertambah, reputasi naik. Langganan bertambah sendiri seiring penjualan warung.</small>`,[],
      [[`Stok otomatis: ${u.stokAuto?'AKTIF':'nonaktif'} (ketuk ubah)`,()=>{u.stokAuto=u.stokAuto?0:1;save();say(u.stokAuto?'Stok otomatis aktif, diisi tiap pagi.':'Stok otomatis nonaktif.');stokPanel()}],
       [`Target stok: ${u.stokTarget}/jenis (ketuk ganti)`,()=>{u.stokTarget=u.stokTarget>=50?10:u.stokTarget===10?20:u.stokTarget===20?30:50;save();stokPanel()}],
       [`Promo langganan ${rp(50000)} (+3 langganan)`,()=>{if(s.money<50000)return say('Uang kurang.');if(u.langganan>=50)return say('Langganan sudah maksimal 50 orang.');s.money-=50000;s.spent+=50000;u.modal+=50000;u.langganan=Math.min(50,u.langganan+3);q.rep+=3;log(`Promo langganan -${rp(50000)}`);save();say('Tiga pelanggan baru jadi langganan warungmu!');stokPanel()}],
       ['Kembali',warungPanel]]);
  }
  function warungPanel(){
    if(!warungAda())return sheet('Warung berkembang','Bangun warung sendiri dulu lewat Milik → Bangun, lalu cabang, karyawan, dan menu sendiri terbuka di sini.',[],[['Kembali',panel]]);
    const berikut=CABANG[u.cabang];
    sheet('Warung berkembang',`Warung utama level ${warungLvl()}/5 · Cabang desa ${u.cabang}/3 · cabang kota ${u.cabangKota?bintang(u.cabangKota)+' ':''}level ${u.cabangKota}/5 · waralaba ${u.waralaba}/5 gerai · asisten pribadi ${asistenAda(s)?'1 orang (semua usaha)':'belum direkrut'} · menu ${u.menu.length}/6 (harga ${u.harga}%) · menu musiman ${u.menuMusim?items[u.menuMusim].n:'belum dipilih'}<br>Stok warung dipakai bersama semua cabang. Cabang kota: saluran penjualan efektif ${KOTA_SALURAN[u.cabangKota]} dan harga +${Math.round((KOTA_HARGA_F[u.cabangKota]-1)*100)}% (naik level manfaatnya makin kecil, premium maks +28%). Waralaba: mitra menjual menu sendiri, royalti bersih sekarang ${rp(waralabaBersih(u.waralaba))}/hari dibayar tiap pagi (royalti gerai tambahan menurun, biaya kemitraan naik). Warung ${q.open?'BUKA':'TUTUP'}.`,
      [...(warungLvl()<5?[{label:`Naikkan warung utama level ${warungLvl()+1}<br>${rp(WARUNG_HARGA[warungLvl()])} · saluran +${WARUNG_SALURAN[warungLvl()+1]-WARUNG_SALURAN[warungLvl()]}, harga +${Math.round((WARUNG_PREMIUM[warungLvl()+1]-1)*100)}%`,off:s.money<WARUNG_HARGA[warungLvl()],fn:()=>{if(spend(WARUNG_HARGA[warungLvl()],'Naikkan warung utama')){u.warungLvl=warungLvl()+1;q.rep+=4;redo()}}}]:[]),
       ...(berikut?[{label:`${berikut.n}<br>${rp(berikut.harga)}`,off:s.money<berikut.harga,fn:()=>{if(spend(berikut.harga,berikut.n)){u.cabang++;q.rep+=5;redo()}}}]:[]),
       ...(u.cabangKota<5?[{label:`${u.cabangKota?`Naikkan cabang kota level ${u.cabangKota+1}/5`:'Buka cabang kota level 1/5 (dekat mal)'}<br>${rp(CABANG_KOTA_HARGA[u.cabangKota])} · saluran ${KOTA_SALURAN[u.cabangKota]}→${KOTA_SALURAN[u.cabangKota+1]} · harga +${Math.round((KOTA_HARGA_F[u.cabangKota+1]-1)*100)}%`,off:s.money<CABANG_KOTA_HARGA[u.cabangKota],fn:()=>{if(spend(CABANG_KOTA_HARGA[u.cabangKota],'Cabang kota')){u.cabangKota++;q.rep+=6;redo()}}}]:[]),
       ...(u.waralaba<5?[{label:`Buka gerai waralaba ${u.waralaba+1}/5<br>${rp(WARALABA_HARGA[u.waralaba])} · royalti bersih +${rp(waralabaBersih(u.waralaba+1)-waralabaBersih(u.waralaba))}/hari (total ${rp(waralabaBersih(u.waralaba+1))}/hari)`,off:s.money<WARALABA_HARGA[u.waralaba]||u.cabang<1,fn:()=>{if(u.cabang<1)return say('Buka minimal 1 cabang desa dulu sebelum waralaba.');const harga=WARALABA_HARGA[u.waralaba];if(s.money<harga)return say('Uang kurang.');s.money-=harga;s.spent+=harga;u.waralabaModal+=harga;u.waralaba++;q.rep+=5;log(`Gerai waralaba -${rp(harga)}`);save();say(`Gerai waralaba ${u.waralaba}/5 buka! Royalti bersih total ${rp(waralabaBersih(u.waralaba))}/hari mulai besok pagi.`);warungPanel()}}]:[])],
      [['Stok otomatis & langganan',stokPanel],['Asisten pribadi',karyawanPanel],['Menu sendiri & musiman',menuSendiri],['Kembali',panel]]);
  }
  function kirimPaket(){
    if(!u.paket.length)return say('Belum ada paket menunggu.');
    const total=u.paket.reduce((a,p)=>a+p.bayar,0),n=u.paket.length;
    u.paket=[];u.terjual+=n;u.rating=Math.min(5,u.rating+.1);earn(total,'Kirim paket online');s.xp+=5*n;save();
    say(`${n} paket terkirim: +${rp(total)}. Rating toko ${u.rating.toFixed(1)}.`);
    internetPanel();
  }
  function pasangOnline(k:string){
    const tas=has(k),pilihan=[...new Set([1,5,10,tas])].filter(n=>n>0&&n<=tas);
    sheet(`Pasang ${items[k].n}`,`Di Tas ${tas} · harga online ${rp((items[k].sell??items[k].buy!)*1.5*TOWER_PREMIUM[u.tower])} + ongkir ${rp(TOWER_ONGKIR[u.tower])}<br>Pilih jumlah yang dipasang sekaligus.`,
      pilihan.map(n=>({k,label:`Pasang x${n}${n===tas&&n>1?' (semua)':''}`,fn:()=>{const m=Math.min(n,has(k));if(!m)return internetPanel();
        s.inv[k]-=m;if(s.inv[k]<=0)delete s.inv[k];u.online[k]=(u.online[k]??0)+m;save();say(`${items[k].n} x${m} dipasang di toko online.`);internetPanel()}})),
      [['Kembali',internetPanel]]);
  }
  function internetPanel(){
    const stok=Object.entries(u.online).filter(([,n])=>n>0);
    const cells=Object.keys(s.inv).filter(k=>items[k]&&(items[k].sell||items[k].food)).map(k=>({k,label:`${items[k].n} x${has(k)}<br>Pasang online ${rp((items[k].sell??items[k].buy!)*1.5*TOWER_PREMIUM[u.tower])}<br><small>ketuk pilih jumlah</small>`,fn:()=>pasangOnline(k)}));
    sheet('Internet desa',`${sinyal()}${u.tower?` · ${bintang(u.tower)} level ${u.tower}/5 · pesanan ±tiap ${TOWER_GAP[u.tower]} menit · harga online +${Math.round((TOWER_PREMIUM[u.tower]-1)*100)}% · ongkir ${rp(TOWER_ONGKIR[u.tower])}`:''} · rating toko ${u.rating.toFixed(1)}/5 · paket menunggu ${u.paket.length}<br>${u.tower?'Ketuk barang Tas untuk memasang di toko online. Pesanan datang sendiri, kirim paket untuk dibayar + ongkir.':'Bangun tower sinyal dulu agar toko online bisa menerima pesanan.'}<br>Online: ${stok.map(([k,n])=>items[k].n+' x'+n).join(', ')||'kosong'}`,cells,
      [...(u.tower<5?[[`${u.tower?'Naikkan':'Bangun'} tower level ${u.tower+1}/5 ${rp(TOWER_HARGA[u.tower])} (pesanan ±tiap ${TOWER_GAP[u.tower+1]} mnt · harga online +${Math.round((TOWER_PREMIUM[u.tower+1]-1)*100)}% · ongkir ${rp(TOWER_ONGKIR[u.tower+1])})`,()=>{if(spend(TOWER_HARGA[u.tower],'Tower sinyal')){u.tower++;q.rep+=5;redo()}}] as [string,()=>void]]:[]),
       ...(u.paket.length?[['Kirim semua paket ('+u.paket.length+')',kirimPaket] as [string,()=>void]]:[]),
       ...(stok.length?[['Tarik semua stok online',()=>{for(const[k,n]of stok)s.inv[k]=has(k)+n;u.online={};save();internetPanel()}] as [string,()=>void]]:[]),
       ['Kembali',panel]]);
  }
  function pembukuan(){
    const u5pend=Object.entries(u.u5pend).reduce((a,[k,v])=>a+(u.u5owner[k]===1?v:0),0),u5modal=Object.entries(u.u5modal).reduce((a,[k,v])=>a+(u.u5owner[k]===1?v:0),0);
    const bisnis=q.income+u.pendapatan+u.pendapatan2+u.pmcPendapatan+u.waralabaPendapatan+u.lasPendapatan+u.salonPendapatan+u.laundryPendapatan+u.rukoDesaPendapatan+u.sumurBorPendapatan+u5pend+u.tokoPend;
    const kerja=Math.max(0,s.earned-bisnis);
    const modalWarung=warungAda()?1200000:0;
    const modalUsaha=modalWarung+u.modal+u.modal2+u.pmcModal+u.waralabaModal+u.lasModal+u.salonModal+u.laundryModal+u.rukoDesaModal+u.sumurBorModal+u.listrikModal+u5modal+u.tokoModal;
    const laba=bisnis-modalUsaha-u.gajiTotal-u.pmcGajiTotal-u.lasGaji-u.salonGaji-u.laundryGaji-u.karGajiTotal-u.tokoGaji;
    sheet('Pembukuan keuangan',
      `<b>Penghasilan kerja &amp; lainnya</b> (kerja, misi, jual hasil tani/ikan): ${rp(kerja)}<br>`+
      `<b>Penghasilan warung/bisnis</b>: ${rp(bisnis)}<br>`+
      `&nbsp;&nbsp;Warung utama: ${rp(q.income)} · Cabang desa/kota/menu musiman/online: ${rp(u.pendapatan)} · Royalti waralaba: ${rp(u.waralabaPendapatan)} · Kos/kolam/pabrik: ${rp(u.pendapatan2)} · Pemancingan: ${rp(u.pmcPendapatan)}<br>`+
      `&nbsp;&nbsp;11 usaha baru milikmu (termasuk Depot Air Isi Ulang): ${rp(u5pend)} · Toko Serba Ada: ${rp(u.tokoPend)} (gaji karyawan toko ${rp(u.tokoGaji)})<br>`+
      `&nbsp;&nbsp;Bengkel las: ${rp(u.lasPendapatan)} · Salon: ${rp(u.salonPendapatan)} · Laundry: ${rp(u.laundryPendapatan)} (pembukuan terpisah per usaha)<br>Ruko desa: ${rp(u.rukoDesaPendapatan)} · Sumur bor: ${rp(u.sumurBorPendapatan)} · Tagihan listrik: ${rp(u.listrikTagihan)}<br>`+
      `<b>Modal usaha</b>: ${rp(modalUsaha)} (warung ${rp(modalWarung)} + cabang/karyawan/tower ${rp(u.modal)} + kos/kolam/pabrik ${rp(u.modal2)} + pemancingan ${rp(u.pmcModal)})<br>`+
      `Kota besar: gaji kantor & kerja kota ${rp(u.kotaGaji)} (penghasilan kerja) · bisnis kota ${rp(u.kotaBisnis)} · modal kota ${rp(u.kotaModal)} · biaya kota ${rp(u.kotaBiaya)} · pinjaman bank ${rp(u.pinjam)}<br>`+
      `Gaji karyawan total: ${rp(u.gajiTotal+u.pmcGajiTotal+u.lasGaji+u.salonGaji+u.laundryGaji+u.karGajiTotal)} (warung ${rp(u.gajiTotal)} + pemancingan ${rp(u.pmcGajiTotal)} + las/salon/laundry ${rp(u.lasGaji+u.salonGaji+u.laundryGaji)} + kos/kolam/pabrik/homestay/kota ${rp(u.karGajiTotal)}) — pekerja tetap tiap usaha (panel Pekerja Semua Usaha) + 1 asisten pribadi, gaji menyesuaikan<br>`+
      `<b>Laba bersih usaha</b>: ${rp(laba)}<br>`+
      `Uang tunai ${rp(s.money)} · Tabungan ${rp(s.bank)}<br>`+
      `Total pemasukan ${rp(s.earned)} · Total pengeluaran ${rp(s.spent)} · Selisih ${rp(s.earned-s.spent)}<br>`+
      `<small>Riwayat terakhir:<br>${s.log.join('<br>')||'Belum ada transaksi.'}</small>`,[],
      [['Kembali',panel]]);
  }
  function panel(){
    sheet('Usaha',`Cabang ${u.cabang}/3 · asisten pribadi ${asistenAda(s)?'aktif':'belum ada'} · menu ${u.menu.length}/6 · ${sinyal()}<br>Terjual cabang/online ${u.terjual} · pendapatan ${rp(u.pendapatan)}`,[],
      [['Pekerja semua usaha',()=>panelPekerja(s,say)],['Warung berkembang',warungPanel],['Asisten pribadi',()=>panelSemuaKaryawan(sc,s,say,redo,panel)],['Internet desa & jualan online',internetPanel],...extra,['Pembukuan keuangan',pembukuan]]);
  }
  const nav=document.createElement('button');nav.className='btn';nav.textContent='Usaha';
  nav.onclick=()=>{if(!document.getElementById('dlg'))panel()};
  document.getElementById('p4nav')!.append(nav);
  // ---- penjualan cabang/menu + pesanan online + gaji ----
  const now=()=>s.day*1440+s.minutes;
  let clock=0;
  function tick(dt:number){
    const v=sc.cameras.main.worldView;
    if(Math.abs(TOWER.x-v.centerX)<v.width&&Math.abs(TOWER.y-v.centerY)<v.height){
      lampu.setAlpha(.35+.65*Math.abs(Math.sin(sc.time.now/500)));
      gelombang.forEach((w,i)=>{const t=((sc.time.now/1600)+i/3)%1;w.setRadius(18+t*70).setAlpha((1-t)*.7)})}
    staf.forEach((im,i)=>{if(Math.abs(im.x-v.centerX)<v.width)im.setY(posStaf(i)[1]+Math.sin(sc.time.now/400+i*1.7)*2)});
    if((clock+=dt)<1)return;clock=0;
    if(!u.gajiHari){u.gajiHari=s.day;u.waralabaHari=s.day;u.last=now();u.lastOnline=now();return}
    if(!u.waralabaHari)u.waralabaHari=s.day;
    while(u.waralabaHari<s.day){u.waralabaHari++;
      if(u.waralaba>0){const kotor=WARALABA_ROYALTI[u.waralaba],rawat=WARALABA_RAWAT[u.waralaba],royalti=kotor-rawat;s.money+=royalti;s.earned+=royalti;u.waralabaPendapatan+=royalti;log(`Royalti waralaba ${u.waralaba} gerai bersih +${rp(royalti)}`);say(`Royalti waralaba ${u.waralaba} gerai: kotor ${rp(kotor)} - biaya kemitraan ${rp(rawat)} = bersih +${rp(royalti)}.`);save()}}
    if(u.gajiHari<s.day){u.gajiHari=s.day;
      if(warungAda()){
        if(u.stokAuto){let biaya=0,isi=0;
          for(const k of['nasi','gorengan','teh','kopi']){const kurang=u.stokTarget-(q.shop[k]??0);
            if(kurang>0){const n=Math.min(kurang,Math.floor(s.money/(items[k].buy??5000)));
              if(n>0){s.money-=n*(items[k].buy??5000);s.spent+=n*(items[k].buy??5000);biaya+=n*(items[k].buy??5000);q.shop[k]=(q.shop[k]??0)+n;isi+=n}}}
          if(isi){log(`Stok otomatis warung -${rp(biaya)}`);say(`Stok otomatis: ${isi} barang pokok diisi ke warung (-${rp(biaya)}).`)}}
        const tumbuh=Math.min(50,Math.floor(q.sold/20));
        if(tumbuh>u.langganan){u.langganan=tumbuh;say(`Pelanggan langganan warung bertambah jadi ${u.langganan} orang!`)}
        if(u.langganan>0&&q.open){let datang=0,total=0;
          for(let i=0;i<Math.min(u.langganan,10);i++){const keys=Object.keys(q.shop).filter(k=>q.shop[k]>0);if(!keys.length)break;
            const k=keys[Math.floor(Math.random()*keys.length)];
            const p=Math.round((items[k].sell??items[k].buy!)*1.3*WARUNG_PREMIUM[warungLvl()]*hargaDinamis(s,k)*.9);
            if(--q.shop[k]<=0)delete q.shop[k];
            s.money+=p;s.earned+=p;q.income+=p;q.sold++;total+=p;datang++;u.langgananPoin+=10}
          if(datang){q.rep+=1;log(`Pelanggan langganan +${rp(total)}`);say(`${datang} pelanggan langganan belanja pagi ini: +${rp(total)} (diskon langganan 10%).`)}}
        save()}}
    const h=s.minutes/60;
    // cabang + menu: saluran penjualan tambahan dari stok warung bersama
    const saluran=WARUNG_SALURAN[warungLvl()]+u.cabang+KOTA_SALURAN[u.cabangKota]+(u.menu.length?1:0)+(u.menuMusim&&MUSIMAN[season(s.day)].includes(u.menuMusim)?1:0);
    if(warungAda()&&q.open&&saluran>0&&h>=7&&h<20){
      const gap=Math.max(18,70-saluran*12-(asistenAda(s)?12:0)-u.menu.length*3);
      for(let n=0;now()-u.last>=gap;n++){
        if(n>=20){u.last=now();break}
        u.last+=gap;const keys=Object.keys(q.shop).filter(k=>q.shop[k]>0);
        if(!keys.length||Math.random()>.75)continue;
        const menuKeys=keys.filter(k=>u.menu.includes(k));
        const musimAktif=u.menuMusim&&MUSIMAN[season(s.day)].includes(u.menuMusim)&&keys.includes(u.menuMusim);
        const k=musimAktif&&Math.random()<.5?u.menuMusim:menuKeys.length&&Math.random()<.7?menuKeys[Math.floor(Math.random()*menuKeys.length)]:keys[Math.floor(Math.random()*keys.length)];
        const dasar=items[k].sell??items[k].buy!;
        const p=Math.round(dasar*(u.menu.includes(k)?u.harga/100:1.3)*(k===u.menuMusim&&MUSIMAN[season(s.day)].includes(k)?1.4:1)*KOTA_HARGA_F[u.cabangKota]*WARUNG_PREMIUM[warungLvl()]*hargaDinamis(s,k));
        if(--q.shop[k]<=0)delete q.shop[k];
        earn(p,'Cabang/menu: '+items[k].n);u.terjual++;q.sold++;s.xp+=2;save();
        say(`${k===u.menuMusim&&MUSIMAN[season(s.day)].includes(k)?'Menu musiman laris':u.menu.includes(k)?'Menu laris':u.cabangKota?'Cabang kota/desa':'Cabang'}: ${items[k].n} +${rp(p)}.`);
      }
    }else u.last=now();
    // pesanan online datang sesuai kekuatan sinyal
    if(u.tower>0){
      const gap=TOWER_GAP[u.tower];
      for(let n=0;now()-u.lastOnline>=gap;n++){
        if(n>=10){u.lastOnline=now();break}
        u.lastOnline+=gap;const keys=Object.keys(u.online).filter(k=>u.online[k]>0);
        if(!keys.length||Math.random()>.8)continue;
        const k=keys[Math.floor(Math.random()*keys.length)];
        if(--u.online[k]<=0)delete u.online[k];
        const bayar=Math.round((items[k].sell??items[k].buy!)*1.5*TOWER_PREMIUM[u.tower])+TOWER_ONGKIR[u.tower];
        if(tugasAktif(s,'antar')){u.terjual++;earn(bayar,'Paket online: '+items[k].n);say(`Asisten pribadi mengirim paket ${items[k].n}: +${rp(bayar)}.`)}
        else{u.paket.push({k,bayar});say(`Pesanan online masuk: ${items[k].n}. Kirim paket lewat panel Usaha.`)}
        save();
      }
    }else u.lastOnline=now();
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    for(let i=0;i<u.cabang;i++)if(Math.hypot(x-CABANG[i].x,y-CABANG[i].y)<85)return{label:CABANG[i].n,run:warungPanel};
    if(u.cabangKota&&Math.hypot(x-CABANG_KOTA.x,y-CABANG_KOTA.y)<110)return{label:`Cabang warung kota ${bintang(u.cabangKota)} level ${u.cabangKota}/5`,run:warungPanel};
    if(Math.hypot(x-TOWER.x,y-TOWER.y)<90)return{label:u.tower?`Tower sinyal ${bintang(u.tower)} level ${u.tower}/5`:'Bangun tower sinyal',run:internetPanel};
  }
  function mini(m:CanvasRenderingContext2D,ox:number,oy:number,k:number){
    m.fillStyle='#c6452e';for(let i=0;i<u.cabang;i++)m.fillRect((CABANG[i].x-ox)*k-3,(CABANG[i].y-oy)*k-3,6,6);
    m.fillStyle=u.tower?'#6cc8f5':'#9aa4ae';m.beginPath();m.arc((TOWER.x-ox)*k,(TOWER.y-oy)*k,4,0,7);m.fill();
  }
  return{find,tick,mini,panel};
}
