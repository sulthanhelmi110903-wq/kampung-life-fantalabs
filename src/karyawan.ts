import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import {items} from './items';
import {tex,soft,material,facet,roofTiles} from './art';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Asisten pribadi (1.33.0): CUKUP 1 karyawan asisten pribadi yang mengerjakan
// semuanya di semua usaha sesuai kebutuhan (beli bahan, bersih-bersih, memberi
// pakan, antar paket, produksi, dll — benar-benar dikerjakan tiap pagi).
// Gaji = pokok + tunjangan tugas aktif. Fasilitas rumah asisten di lahan pemain.
export const TUGAS=[
 ['layani','Melayani pelanggan','pelanggan semua usaha dilayani, pemasukan tambahan',6000],
 ['beli','Beli bahan & stok','belanja bahan/stok yang mulai habis, otomatis dari uang kas',4000],
 ['bersih','Bersih-bersih','semua tempat usaha dibersihkan, reputasi naik',3000],
 ['pakan','Memberi pakan','pakan ikan kolam/pemancingan & ternakmu tiap hari',4000],
 ['antar','Antar paket & pesanan','paket online/pesanan diantar, tidak menumpuk',4000],
 ['rawat','Rawat tanaman & hewan','siram tanaman, rawat hewan agar sehat',3000],
 ['jaga','Jaga & keamanan','jaga semua usaha, stok & penghuni aman',5000],
 ['produksi','Masak & produksi','masak menu warung / produksi pabrik / jasa ekstra',5000],
 ['promosi','Promosi','cari pelanggan & penghuni baru',3000],
 ['catat','Kasir & pembukuan','kasir rapi, laporan & rating terjaga',3000],
] as const;
export type TugasId=typeof TUGAS[number][0];
const POKOK=50000,REKRUT=100000;
export const RUMAH_KAR=[{n:'Rumah asisten pribadi',harga:800000},{n:'Rumah asisten tembok',harga:1500000},{n:'Rumah asisten gedong',harga:2500000}];
interface Biz{id:string;n:string;built:(s:Save)=>boolean;layani:number}
export const BIZ:Biz[]=[
 {id:'warung',n:'Warung & cabang',built:s=>s.p5.b.includes('warung'),layani:15000},
 {id:'kos',n:'Kos-kosan',built:s=>s.usaha.kos>0,layani:8000},
 {id:'kolam',n:'Kolam budidaya',built:s=>s.usaha.kolam>0,layani:6000},
 {id:'pabrik',n:'Pabrik tahu tempe',built:s=>s.usaha.pabrik>0,layani:10000},
 {id:'pmc',n:'Usaha pemancingan',built:s=>s.usaha.pmc>0,layani:12000},
 {id:'las',n:'Bengkel Las',built:s=>s.usaha.las>0,layani:20000},
 {id:'salon',n:'Salon Kecantikan',built:s=>s.usaha.salon>0,layani:15000},
 {id:'laundry',n:'Laundry Kiloan',built:s=>s.usaha.laundry>0,layani:12000},
 {id:'homestay',n:'Homestay',built:s=>s.usaha.homestay>0,layani:15000},
 {id:'kota',n:'Bisnis kota (toko mal & ruko)',built:s=>s.usaha.tokoKota>0||s.usaha.ruko>0,layani:25000},
];
export const tugasAsisten=(s:Save):TugasId[]=>{
  if(s.usaha.asistenAuto)return TUGAS.map(([k])=>k); // otomatis semua: semua tugas aktif
  const t=s.usaha.tugasKar['asisten'];
  return (Array.isArray(t)?t:TUGAS.map(([k])=>k)).filter((x):x is TugasId=>TUGAS.some(([k])=>k===x));
};
export const asistenAda=(s:Save)=>s.usaha.asisten>0;
export const tugasAktif=(s:Save,t:TugasId)=>asistenAda(s)&&tugasAsisten(s).includes(t);
// gaji asisten per hari: pokok + tunjangan tugas aktif, diskon fasilitas rumah
export const gajiAsisten=(s:Save)=>{
  const tunjangan=tugasAsisten(s).reduce((a,t)=>a+(TUGAS.find(([k])=>k===t)?.[3]??0),0);
  return Math.round((POKOK+tunjangan)*(s.usaha.rumahKar?0.9:1)/500)*500;
};
// kompatibilitas modul usaha lama (gaji per usaha sudah tidak dipakai: 1 asisten)
export const gajiPer=(s:Save,_id:string)=>gajiAsisten(s);
const log=(s:Save,t:string)=>{s.log=[`H${s.day} ${t}`,...s.log].slice(0,12)};
// ---- panel asisten pribadi (dipakai semua panel usaha) ----
export function panelAsisten(sc:Phaser.Scene,s:Save,say:(t:string)=>void,redo:()=>void,back:()=>void){
  const u=s.usaha,save=()=>storeSave(s),tugas=tugasAsisten(s);
  const usahaAktif=BIZ.filter(b=>b.built(s));
  const cells=TUGAS.map(([tid,nama,desc,tunj])=>({label:`${tugas.includes(tid)?'✓':'○'} ${nama}<br><small>${desc} · tunjangan +${rp(tunj)}/hari</small>`,fn:()=>{
    const kini=tugasAsisten(s);u.asistenAuto=0;
    u.tugasKar['asisten']=kini.includes(tid)?kini.filter(t=>t!==tid):[...kini,tid];if(u.tugasKar['asisten'].length===TUGAS.length)u.asistenAuto=1;
    save();say(`Tugas ${nama} ${kini.includes(tid)?'dimatikan':'diaktifkan'}. Gaji asisten menyesuaikan: ${rp(gajiAsisten(s))}/hari.`);
    panelAsisten(sc,s,say,redo,back)}}));
  const berikut=u.rumahKar<3?RUMAH_KAR[u.rumahKar]:undefined;
  sheet('Asisten pribadi',
    u.asisten
      ?`1 asisten pribadi mengerjakan semuanya di ${usahaAktif.length} usahamu (${usahaAktif.map(b=>b.n).join(', ')||'belum ada usaha'}).<br>`+
       `Mode <b>${u.asistenAuto?'otomatis semua':'manual'}</b> · Gaji <b>${rp(gajiAsisten(s))}/hari</b> (pokok ${rp(POKOK)} + tunjangan ${tugas.length} tugas aktif${u.rumahKar?', diskon fasilitas rumah 10%':''}), dibayar tiap pagi. Ia mengikuti kamu dan bekerja tiap pagi sesuai kebutuhan.<br>`+
       `Fasilitas rumah di lahanmu: ${u.rumahKar?RUMAH_KAR[u.rumahKar-1].n+' — asisten tinggal di lahanmu, gaji lebih ringan & betah':'belum ada — bangun rumah asisten di lahanmu'}.<br>`+
       `<small>Ketuk tugas untuk aktif/mati, gaji menyesuaikan. Laporan kerja terakhir: ${u.karLaporan||'belum ada — asisten bekerja tiap pagi.'}</small>`
      :`Cukup <b>1 karyawan asisten pribadi</b> yang mengerjakan semuanya di semua usahamu: beli bahan, bersih-bersih, memberi pakan, antar paket, masak/produksi, promosi, jaga, kasir — sesuai kebutuhan, tiap pagi.<br>`+
       `Gaji pokok ${rp(POKOK)}/hari + tunjangan tugas aktif (semua tugas ${rp(gajiAsisten(s))}/hari). Rekrut sekali ${rp(REKRUT)}.`,
    u.asisten?cells:[],
    [...(!u.asisten?[[`Rekrut asisten pribadi ${rp(REKRUT)}`,()=>{if(s.money<REKRUT)return say('Uang kurang.');s.money-=REKRUT;s.spent+=REKRUT;u.modal+=REKRUT;u.asisten=1;u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);s.p5.rep+=3;log(s,`Rekrut asisten pribadi -${rp(REKRUT)}`);save();say('Asisten pribadi mulai bekerja! Semua tugas aktif, ia mengikuti kamu.');redo()}] as [string,()=>void]]:[]),
     ...(u.asisten?[[`Otomatis semua: ${u.asistenAuto?'AKTIF':'nonaktif'} (ketuk ubah)`,()=>{u.asistenAuto=u.asistenAuto?0:1;if(u.asistenAuto)u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();say(u.asistenAuto?'Otomatis semua AKTIF: asisten mengecek kebutuhan dan mengerjakan semuanya sendiri.':'Otomatis semua nonaktif: tugas manual sesuai pilihan.');panelAsisten(sc,s,say,redo,back)}] as [string,()=>void],
                    ['Ketik perintah bebas',()=>panelPerintah(sc,s,say,redo,()=>panelAsisten(sc,s,say,redo,back))] as [string,()=>void],
                    ['Aktifkan SEMUA tugas',()=>{u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();say(`Semua tugas aktif. Gaji ${rp(gajiAsisten(s))}/hari.`);panelAsisten(sc,s,say,redo,back)}] as [string,()=>void],
                    ['Lepas asisten pribadi',()=>{u.asisten=0;save();say('Asisten pribadi dilepas.');redo()}] as [string,()=>void]]:[]),
     ...(berikut?[[`${u.rumahKar?'Naikkan':'Bangun'} ${berikut.n} di lahan ${rp(berikut.harga)}`,()=>{
        if(!s.p5.land)return say('Beli lahan dulu lewat Milik → Properti, rumah asisten dibangun di lahanmu.');
        if(s.money<berikut.harga)return say('Uang kurang.');
        s.money-=berikut.harga;s.spent+=berikut.harga;u.modal+=berikut.harga;u.rumahKar++;s.p5.rep+=5;
        log(s,`${berikut.n} -${rp(berikut.harga)}`);save();say(`${berikut.n} berdiri di lahanmu! Asisten tinggal di sana.`);redo()}] as [string,()=>void]]:[]),
     ['Kembali',back]]);
}
// eksekutor perintah dari makeKaryawan (kerja nyata di dunia game)
let eksekutor:((teks:string)=>string)|undefined;
// Ketik perintah bebas: contoh "beli kedelai 10", "bersihkan semua",
// "beri pakan ternak", "antar paket", "masak menu", "siram tanaman",
// "promosi kos", "jaga malam", "kerja semua", "laporan".
export function panelPerintah(sc:Phaser.Scene,s:Save,say:(t:string)=>void,redo:()=>void,back:()=>void){
  document.getElementById('dlg')?.remove();
  const d=document.createElement('div');d.id='dlg';d.className='panel sheet';
  d.innerHTML=`<h3>Perintah bebas untuk asisten</h3>
    <p>Ketik perintah apa saja, asisten langsung mengerjakannya. Contoh: <b>beli kedelai 10</b> · <b>bersihkan semua</b> · <b>beri pakan ternak</b> · <b>antar paket</b> · <b>masak menu</b> · <b>siram tanaman</b> · <b>promosi</b> · <b>jaga malam</b> · <b>kerja semua</b> · <b>isi bensin</b> · <b>servis kendaraan</b> · <b>laporan</b></p>`;
  const input=document.createElement('input');
  input.type='text';input.placeholder='Ketik perintah di sini…';input.autocomplete='off';
  input.style.cssText='width:100%;box-sizing:border-box;padding:12px 14px;margin:6px 0 10px;border-radius:12px;border:2px solid #8a5a30;background:#fff8e8;color:#3d220d;font-size:16px';
  const hasil=document.createElement('p');
  const kirim=()=>{const teks=input.value.trim();if(!teks)return;
    hasil.textContent=eksekutor?eksekutor(teks):'Asisten belum siap.';
    input.value='';input.focus()};
  input.onkeydown=e=>{if(e.key==='Enter')kirim();e.stopPropagation()};
  const btnKirim=document.createElement('button');btnKirim.className='btn';btnKirim.textContent='Kirim perintah';btnKirim.onclick=kirim;
  const btnAuto=document.createElement('button');btnAuto.className='btn';
  btnAuto.textContent=`Otomatis semua: ${s.usaha.asistenAuto?'AKTIF':'nonaktif'}`;
  btnAuto.onclick=()=>{s.usaha.asistenAuto=s.usaha.asistenAuto?0:1;storeSave(s);
    btnAuto.textContent=`Otomatis semua: ${s.usaha.asistenAuto?'AKTIF':'nonaktif'}`;
    hasil.textContent=s.usaha.asistenAuto?'Otomatis semua AKTIF: asisten mengecek kebutuhan sendiri.':'Otomatis semua nonaktif.'};
  const btnTutup=document.createElement('button');btnTutup.className='btn';btnTutup.textContent='Kembali';
  btnTutup.onclick=()=>{d.remove();back()};
  d.append(input,hasil,btnKirim,btnAuto,btnTutup);
  document.getElementById('ui')!.append(d);
  setTimeout(()=>input.focus(),60);
}
// kompatibilitas: semua tombol karyawan per usaha membuka panel asisten yang sama
export const panelKaryawan=(sc:Phaser.Scene,s:Save,say:(t:string)=>void,_id:string,redo:()=>void,back:()=>void)=>panelAsisten(sc,s,say,redo,back);
export const panelSemuaKaryawan=(sc:Phaser.Scene,s:Save,say:(t:string)=>void,redo:()=>void,back:()=>void)=>panelAsisten(sc,s,say,redo,back);
// ---- visual rumah asisten di lahan + figur asisten mengikuti pemain + kerja harian ----
export const RUMAH_KAR_POS={x:2225,y:2405};
export function makeKaryawan(sc:Phaser.Scene,s:Save,say:(t:string)=>void,getPlayer:()=>{x:number;y:number;room?:boolean}=()=>({x:s.x,y:s.y})){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  // migrasi save lama: karyawan per usaha menjadi 1 asisten pribadi
  const lama=u.karyawan+u.kosKar+u.kolamKar+u.pabrikKar+u.pmcKaryawan+u.lasKar+u.salonKar+u.laundryKar+u.homestayKar+u.kotaKar;
  if(lama>0&&!u.asisten){u.asisten=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t)}
  if(u.asisten){u.karyawan=u.kosKar=u.kolamKar=u.pabrikKar=u.pmcKaryawan=u.lasKar=u.salonKar=u.laundryKar=u.homestayKar=u.kotaKar=0}
  tex(sc,'asisten-pribadi',64,96,c=>{
    soft(c,32,90,24,5);
    c.fillStyle='#3a3f6a';c.fillRect(22,58,8,30);c.fillRect(35,58,8,30);
    c.fillStyle='#2a7a6a';c.beginPath();c.roundRect(16,30,32,34,8);c.fill();
    c.fillStyle='#f4f1e0';c.beginPath();c.roundRect(22,38,20,26,4);c.fill();
    c.fillStyle='#e8b48a';c.beginPath();c.arc(32,20,12,0,7);c.fill();
    c.fillStyle='#2a190b';c.beginPath();c.arc(32,14,12,Math.PI,0);c.fill();c.fillRect(20,12,24,5);
    c.fillStyle='#e8a13c';c.fillRect(19,9,26,5);
    c.fillStyle='#2a190b';c.beginPath();c.arc(27,20,1.8,0,7);c.arc(37,20,1.8,0,7);c.fill();
    c.strokeStyle='#8a4a2a';c.lineWidth=2;c.beginPath();c.arc(32,24,5,.3,Math.PI-.3);c.stroke();
  });
  const p0=getPlayer();
  const asistenImg=u.asisten?sc.add.image(p0.x-40,p0.y+8,'asisten-pribadi').setOrigin(.5,.94).setDepth(p0.y+2):undefined;
  const asistenLabel=u.asisten?sc.add.text(p0.x-40,p0.y-92,'Asisten',{fontFamily:'Verdana',fontSize:'11px',color:'#ffedb8',backgroundColor:'#2a5a4a',padding:{x:5,y:2}}).setOrigin(.5).setDepth(p0.y+40):undefined;
  // rumah asisten di lahan pemain
  if(u.rumahKar&&s.p5.land){
    const lvl=u.rumahKar;
    tex(sc,'rumah-karyawan',300,240,c=>{
      soft(c,150,228,132,12);
      c.fillStyle=lvl>=2?'#efe3c8':'#d9b98a';c.fillRect(42,102,216,118);material(c,42,102,216,118,lvl>=2?'bata':'papan');facet(c,42,102,216,118);
      c.fillStyle='#c9b088';c.fillRect(36,214,228,10);
      roofTiles(c,20,48,260,62,lvl>=3?'#2a6a8a':'#a03a2a');
      const kamar=lvl+1;
      for(let i=0;i<kamar;i++){const x=58+i*(184/(kamar-1)),w=34;
        c.fillStyle='#5b381c';c.fillRect(x-3,126,w+6,44);c.fillStyle='#ffd98a';c.fillRect(x,129,w,38);
        c.fillStyle='#5b381c';c.fillRect(x+w/2-1,129,3,38);
        c.fillStyle='#7a4a2a';c.beginPath();c.arc(x+w/2,158,6,0,7);c.fill()}
      c.fillStyle='#6a4526';c.fillRect(132,176,36,44);material(c,132,176,36,44,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(160,198,3.5,0,7);c.fill();
      c.strokeStyle='#4d3a2a';c.lineWidth=2;c.beginPath();c.moveTo(44,186);c.lineTo(116,186);c.stroke();
      ['#2f6f8f','#d9a13b','#b8433a'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(52+i*22,188,16,22)});
      c.fillStyle='#3a7a3a';for(const x of[52,238]){c.beginPath();c.arc(x,216,13,0,7);c.fill()}
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(66,74,168,30,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(70,78,160,22);
      c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('RUMAH ASISTEN',150,93,154);
    });
    sc.add.image(RUMAH_KAR_POS.x,RUMAH_KAR_POS.y,'rumah-karyawan').setOrigin(.5,.95).setDepth(RUMAH_KAR_POS.y).setScale(.82+.08*lvl);
    sc.add.text(RUMAH_KAR_POS.x,RUMAH_KAR_POS.y+26,`${RUMAH_KAR[lvl-1].n}${u.asisten?' · ditinggali asistenmu':''}`,
      {fontFamily:'Verdana',fontSize:'13px',color:'#ffedb8',backgroundColor:'#5b381c',padding:{x:6,y:3}}).setOrigin(.5).setDepth(RUMAH_KAR_POS.y+40);
  }
  // ---- pemasukan per usaha (pembukuan terpisah tetap) ----
  const kredit=(id:string,n:number,why:string)=>{
    if(n<=0)return;s.money+=n;s.earned+=n;
    if(id==='warung')u.pendapatan+=n;
    else if(id==='kos'||id==='kolam'||id==='pabrik')u.pendapatan2+=n;
    else if(id==='pmc')u.pmcPendapatan+=n;
    else if(id==='las')u.lasPendapatan+=n;
    else if(id==='salon')u.salonPendapatan+=n;
    else if(id==='laundry')u.laundryPendapatan+=n;
    else if(id==='homestay')u.desaPendapatan+=n;
    else if(id==='kota'){u.kotaBisnis+=n;u.kotaPendapatan+=n}
    log(s,`${why} +${rp(n)}`);
  };
  const belanja=(n:number,why:string)=>{if(s.money<n)return false;s.money-=n;s.spent+=n;log(s,`${why} -${rp(n)}`);return true};
  // ---- kerja harian: asisten mengerjakan semua tugas aktif di semua usaha ----
  function kerjaHarian(only?:TugasId):string{
    if(!u.asisten)return 'Belum ada asisten pribadi.';
    const tugas=only?[only]:tugasAsisten(s),laporan:string[]=[];let pakanTernak=false,rawat=false;
    for(const b of BIZ){
      if(!b.built(s))continue;
      const hasil:string[]=[];
      for(const t of tugas){
        if(t==='layani'){kredit(b.id,b.layani,`Asisten melayani ${b.n.toLowerCase()}`);hasil.push(`melayani +${rp(b.layani)}`)}
        else if(t==='beli'){
          // sesuai kebutuhan: hanya belanja bila stok/bahan mulai habis
          if(b.id==='warung'){const stok=Object.values(s.p5.shop).reduce((a,n)=>a+n,0);
            if(stok<25&&belanja(20000,'Asisten beli stok warung')){for(const k of['nasi','gorengan','teh','kopi'])s.p5.shop[k]=(s.p5.shop[k]??0)+5;hasil.push('stok warung diisi')}}
          else if(b.id==='pabrik'){if(has('kedelai')<10&&belanja(20000,'Asisten beli kedelai')){s.inv.kedelai=has('kedelai')+8;hasil.push('kedelai +8')}}
          else if(b.id==='kolam'){if(has('pakan')<2&&belanja(20000,'Asisten beli pakan kolam')){s.inv.pakan=has('pakan')+2;hasil.push('pakan +2')}}
          else if(b.id==='pmc'){const kap=[0,200,450][u.pmc];
            if(u.pmcStok<kap*.4&&belanja(20000,'Asisten tebar stok ikan')){const tambah=Math.min(10,kap-u.pmcStok);u.pmcStok+=tambah;hasil.push(`stok ikan +${tambah}`)}}
          else if(s.day%2===0&&belanja(15000,`Asisten beli bahan ${b.n.toLowerCase()}`)){const bonus=Math.round(b.layani*.6);kredit(b.id,bonus,`Bahan ${b.n.toLowerCase()} siap`);hasil.push('bahan siap')}
        }
        else if(t==='bersih'){s.p5.rep+=1;kredit(b.id,5000,`Asisten bersih-bersih ${b.n.toLowerCase()}`);hasil.push('bersih-bersih')}
        else if(t==='pakan'){
          if(b.id==='kolam'&&u.ikanJumlah){u.ikanPakan=s.day;hasil.push('ikan kolam diberi pakan')}
          else if(b.id==='pmc')hasil.push('ikan pemancingan diberi pakan');
          if(!pakanTernak&&s.p4.animals.length){pakanTernak=true;let m=0;
            for(const a of s.p4.animals)if(a.fed!==s.day){a.fed=s.day;a.happy=Math.min(100,a.happy+10);a.health=Math.min(100,a.health+5);m++}
            if(m)hasil.push(`${m} ternak diberi pakan`)}
        }
        else if(t==='antar'){
          if(b.id==='warung'&&u.paket.length){const total=u.paket.reduce((a,p)=>a+p.bayar,0),jml=u.paket.length;u.paket=[];u.terjual+=jml;u.rating=Math.min(5,u.rating+.1);kredit(b.id,total,'Asisten antar paket online');hasil.push(`${jml} paket diantar +${rp(total)}`)}
          else{kredit(b.id,8000,`Asisten antar pesanan ${b.n.toLowerCase()}`);hasil.push('antar pesanan')}
        }
        else if(t==='rawat'&&!rawat){rawat=true;let siram=0;
          for(const p of s.plots)if(p.c&&p.w<=0){p.w=2;siram++}
          for(const a of s.p4.animals){a.health=Math.min(100,a.health+5);a.happy=Math.min(100,a.happy+5)}
          hasil.push(siram?`${siram} tanaman disiram`:'tanaman & hewan dirawat')}
        else if(t==='jaga'){s.p5.rep+=1;hasil.push('jaga & keamanan')}
        else if(t==='produksi'){
          if(b.id==='warung'){let masak=0;const menu=u.menu.filter(k=>['nasgor','pepes','kolak','rujak'].includes(k));
            const resepKar:Record<string,[string,number][]>={nasgor:[['padi',2],['telur',1],['cabai',1]],pepes:[['nila',1],['cabai',1],['tomat',1]],kolak:[['pisang',2],['singkong',1]],rujak:[['mangga',2],['cabai',1]]};
            for(let i=0;i<5&&menu.length;i++){const k=menu[i%menu.length];
              if(resepKar[k].every(([bk,m])=>has(bk)>=m)){for(const[bk,m]of resepKar[k]){s.inv[bk]-=m;if(s.inv[bk]<=0)delete s.inv[bk]}s.p5.shop[k]=(s.p5.shop[k]??0)+1;masak++}}
            hasil.push(masak?`masak ${masak} menu ke stok warung`:'dapur siap')}
          else if(b.id==='pabrik'){if(u.produksiHari!==s.day){u.produksiHari=s.day;u.produksi=0}
            const batch=[0,5,10][u.pabrik];let buat=0;
            while(u.produksi<batch&&has('kedelai')>0&&buat<3){s.inv.kedelai--;if(s.inv.kedelai<=0)delete s.inv.kedelai;
              const k=buat%2?'tempe':'tahu';s.inv[k]=has(k)+2+(u.merek?1:0);u.produksi++;buat++}
            hasil.push(buat?`produksi ${buat} batch tahu/tempe`:'produksi siap')}
          else{kredit(b.id,Math.round(b.layani*.8),`Asisten jasa ekstra ${b.n.toLowerCase()}`);hasil.push('jasa ekstra')}
        }
        else if(t==='promosi'){s.p5.rep+=2;
          if(b.id==='kos'){const kamar=[0,4,8,12,18][u.kos];if(u.penghuni<kamar){u.penghuni++;hasil.push('promosi: penghuni baru masuk')}else hasil.push('promosi kos')}
          else{kredit(b.id,7000,`Promosi asisten ${b.n.toLowerCase()}`);hasil.push('promosi')}
        }
        else if(t==='catat'){u.rating=Math.min(5,u.rating+.05);kredit(b.id,4000,`Asisten kasir & pembukuan ${b.n.toLowerCase()}`);hasil.push('kasir & pembukuan')}
      }
      if(hasil.length)laporan.push(`${b.n}: ${hasil.join(', ')}`);
    }
    if(laporan.length){if(!only)u.karLaporan=laporan.join(' · ');
      say('Asisten pribadi bekerja: '+laporan[0]+(laporan.length>1?` (+${laporan.length-1} usaha lain)` :''));
      return laporan.join(' · ')}
    return 'Tidak ada yang perlu dikerjakan untuk tugas itu saat ini.'
  }
  // ---- ketik perintah bebas ----
  function perintah(teksAsli:string):string{
    if(!u.asisten)return 'Rekrut asisten pribadi dulu di panel Asisten pribadi.';
    const teks=teksAsli.toLowerCase();
    const jamKini=s.day*24+Math.floor(s.minutes/60);
    const siap=(t:TugasId)=>{const k='cmd_'+t;if((s.stock[k]??-99)>=jamKini-1)return false;s.stock[k]=jamKini;return true};
    const kerja=(t:TugasId,nama:string)=>{if(!siap(t))return `Baru saja ${nama}. Tunggu sekitar 1 jam game lagi ya.`;
      const hasil=kerjaHarian(t);save();return hasil};
    if(/isi bensin|bensin/.test(teks)){
      const v=s.p5.v.find(v=>v.k!=='sepeda'&&v.fuel<99);
      if(!v)return 'Semua kendaraan bensinnya penuh, atau belum punya kendaraan bermesin.';
      const biaya=Math.ceil(100-v.fuel)*200+10000;
      if(s.money<biaya)return `Uang kurang untuk antar bensin (${rp(biaya)} termasuk jasa antar).`;
      s.money-=biaya;s.spent+=biaya;v.fuel=100;log(s,`Asisten antar bensin -${rp(biaya)}`);save();
      return `Siap! Bensin ${v.k} diisi penuh, saya antar dari bengkel (${rp(biaya)} termasuk jasa).`;}
    if(/servis/.test(teks)){
      const v=s.p5.v.find(v=>v.k!=='sepeda'&&(s.p9.wear[v.k]??0)>0);
      if(!v)return 'Semua kendaraan kondisinya baik, belum perlu servis.';
      const aus=Math.round(s.p9.wear[v.k]??0),biaya=10000+aus*500+10000;
      if(s.money<biaya)return `Uang kurang untuk servis berkala (${rp(biaya)} termasuk jasa antar).`;
      s.money-=biaya;s.spent+=biaya;s.p9.wear[v.k]=0;u.servisHari[v.k]=s.day;
      log(s,`Asisten servis kendaraan -${rp(biaya)}`);save();
      return `Siap! ${v.k} sudah servis berkala, aus ${aus}% jadi 0% (${rp(biaya)} termasuk jasa antar).`;}
    if(/laporan|catatan kerja/.test(teks))return u.karLaporan||'Belum ada laporan. Asisten bekerja tiap pagi.';
    if(/gaji/.test(teks))return `Gaji asisten ${rp(gajiAsisten(s))}/hari (pokok ${rp(POKOK)} + tunjangan ${tugasAsisten(s).length} tugas${u.rumahKar?', diskon rumah 10%':''}).`;
    if(/otomatis/.test(teks)){u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();
      return 'Otomatis semua AKTIF. Asisten mengecek kebutuhan dan mengerjakan semuanya sendiri.'}
    if(/semua|kerja|bereskan|urus/.test(teks)&&!/beli|bersih|pakan|antar|masak|promosi|jaga|siram|layani|catat/.test(teks)){
      if(!siap('layani'))return 'Asisten baru saja bekerja menyeluruh. Tunggu sekitar 1 jam game lagi.';
      const hasil=kerjaHarian();save();return hasil}
    if(/beli|belanja/.test(teks)){
      // beli barang tertentu: "beli kedelai 10", "beli pakan 5", "beli nasi 3"
      const jumlah=Math.min(50,parseInt(teks.match(/\d+/)?.[0]??'5')||5);
      const kunci=Object.keys(items).find(k=>items[k].buy&&(teks.includes(k)||teks.includes(items[k].n.toLowerCase())));
      if(kunci){const biaya=items[kunci].buy!*jumlah;
        if(s.money<biaya)return `Uang kurang untuk beli ${items[kunci].n} x${jumlah} (${rp(biaya)}).`;
        s.money-=biaya;s.spent+=biaya;s.inv[kunci]=has(kunci)+jumlah;
        log(s,`Asisten beli ${items[kunci].n} x${jumlah} -${rp(biaya)}`);save();
        say(`Asisten membeli ${items[kunci].n} x${jumlah}: -${rp(biaya)}.`);
        return `Siap! ${items[kunci].n} x${jumlah} dibeli (${rp(biaya)}), masuk Tas.`}
      return kerja('beli','belanja bahan')}
    if(/bersih|sapu|pel\b/.test(teks))return kerja('bersih','bersih-bersih');
    if(/pakan|kasih makan|beri makan/.test(teks))return kerja('pakan','memberi pakan');
    if(/antar|kirim|paket/.test(teks))return kerja('antar','mengantar paket');
    if(/siram|rawat|tanaman|kebun/.test(teks))return kerja('rawat','merawat tanaman');
    if(/masak|produksi|buat tahu|buat tempe|dapur/.test(teks))return kerja('produksi','masak/produksi');
    if(/promosi|iklan|cari pelanggan|cari penghuni/.test(teks))return kerja('promosi','promosi');
    if(/jaga|keamanan|ronda/.test(teks))return kerja('jaga','jaga keamanan');
    if(/layani|pelanggan|tamu/.test(teks))return kerja('layani','melayani pelanggan');
    if(/catat|kasir|pembukuan|hitung/.test(teks))return kerja('catat','kasir & pembukuan');
    if(/halo|hai|hei/.test(teks))return 'Halo! Siap bekerja. Ketik perintah seperti "beli bahan", "bersihkan semua", atau "kerja semua".';
    return 'Perintah belum kupahami. Coba: beli kedelai 10 · bersihkan semua · beri pakan · antar paket · masak menu · siram tanaman · promosi · jaga malam · kerja semua · laporan.';
  }
  eksekutor=perintah;
  // ---- otomatis semua: cek kebutuhan tiap jam game, langsung dikerjakan ----
  let jamCek=-1;
  function cekKebutuhan(){
    if(!u.asisten||!u.asistenAuto)return;
    const jam=Math.floor(s.minutes/60);
    if(jam===jamCek||jam<6||jam>=21)return;jamCek=jam;
    const perlu:string[]=[];
    if(u.paket.length)perlu.push('paket online menunggu');
    if(s.p5.b.includes('warung')&&Object.values(s.p5.shop).reduce((a,n)=>a+n,0)<10)perlu.push('stok warung menipis');
    if(u.ikanJumlah&&u.ikanPakan!==s.day)perlu.push('ikan kolam belum diberi pakan');
    if(s.p4.animals.some(a=>a.fed!==s.day))perlu.push('ternak lapar');
    if(s.plots.some(p=>p.c&&p.w<=0))perlu.push('tanaman kering');
    if(!perlu.length)return;
    say('Asisten otomatis: '+perlu.join(', ')+' — langsung dikerjakan.');
    if(u.paket.length)kerjaHarian('antar');
    if(s.p5.b.includes('warung')&&Object.values(s.p5.shop).reduce((a,n)=>a+n,0)<10)kerjaHarian('beli');
    if((u.ikanJumlah&&u.ikanPakan!==s.day)||s.p4.animals.some(a=>a.fed!==s.day))kerjaHarian('pakan');
    if(s.plots.some(p=>p.c&&p.w<=0))kerjaHarian('rawat');
    save();
  }
  let clock=0;
  function tick(dt:number){
    if(asistenImg&&asistenLabel){
      const p=getPlayer(),tx=p.x-42,ty=p.y+10;
      const nx=asistenImg.x+(tx-asistenImg.x)*Math.min(1,dt*4),ny=asistenImg.y+(ty-asistenImg.y)*Math.min(1,dt*4);
      asistenImg.setPosition(nx,ny+Math.sin(sc.time.now/430)*1.6).setDepth(ny+2).setVisible(!p.room);
      asistenLabel.setPosition(nx,ny-100).setDepth(ny+40).setVisible(!p.room);
    }
    if((clock+=dt)<1)return;clock=0;
    cekKebutuhan();
    if(!u.karHari){u.karHari=s.day;return}
    if(s.day-u.karHari>60)u.karHari=s.day-60;
    while(u.karHari<s.day){u.karHari++;
      if(u.asisten){const gaji=gajiAsisten(s);
        if(s.money>=gaji){s.money-=gaji;s.spent+=gaji;u.karGajiTotal+=gaji;log(s,`Gaji asisten pribadi -${rp(gaji)}`);say(`Gaji asisten pribadi: -${rp(gaji)}.`)}
        else if(u.rumahKar){say('Uang kurang untuk gaji, tapi asisten betah tinggal di rumah lahanmu dan tetap bekerja hari ini.')}
        else{u.asisten=0;say('Uang tidak cukup untuk gaji, asisten pribadi berhenti.');save();redo();return}}
      kerjaHarian();save()}
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(u.rumahKar&&s.p5.land&&Math.hypot(x-RUMAH_KAR_POS.x,y-RUMAH_KAR_POS.y)<120)
      return{label:'Rumah asisten pribadi',run:()=>panelAsisten(sc,s,say,redo,()=>{})};
  }
  return{tick,find,panel:()=>panelAsisten(sc,s,say,redo,()=>{})};
}
