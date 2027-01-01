import Phaser from 'phaser';
import {muatLalu} from './ui';
import {sheet} from './p3';
import {Save,storeSave} from './save';
import {items} from './items';
import {tex,soft,material,facet,roofTiles,hero,BLINK,WORK} from './art';
import {DPR} from './hd';
import type {Nav,P} from './nav';
const rp=(n:number)=>'Rp'+Math.round(n).toLocaleString('id-ID');
// Asisten pribadi (1.33.0, lokasi kerja 1.34.0): CUKUP 1 karyawan asisten pribadi yang mengerjakan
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
// 1.42 rumah asisten level 5: diskon gaji, kecepatan kerja, dan diskon belanja
// bahan semuanya diminishing (tambahan tiap level makin kecil, ada batas atas).
export const RUMAH_KAR=[{n:'Rumah asisten pribadi',harga:700000},{n:'Rumah asisten tembok',harga:1100000},{n:'Rumah asisten gedong',harga:1600000},{n:'Rumah asisten asri',harga:2200000},{n:'Rumah asisten megah',harga:2900000}];
export const RUMAH_DISKON=[0,.10,.14,.17,.19,.20]; // diskon gaji, maks 20%
export const RUMAH_KECEPATAN=[1,1.05,1.09,1.12,1.14,1.15]; // jalan & kerja, maks +15%
export const RUMAH_BELANJA=[0,0,.05,.10,.13,.15]; // diskon belanja bahan asisten
const bintang=(n:number)=>'★'.repeat(n);
// faktor layanan per level usaha (1.42): diminishing, dibatasi x1,68
const FAKTOR_LEVEL=[0,1,1.22,1.4,1.55,1.68];
const PMC_KAP=[0,200,450,650,850,1050],KOS_KAMAR=[0,4,8,12,18,24],PABRIK_BATCH=[0,5,10,14,18,22];
const PABRIK_EKSTRA=[0,0,.15,.25,.32,.38];
interface Biz{id:string;n:string;built:(s:Save)=>boolean;layani:number;x:number;y:number}
export const BIZ:Biz[]=[
 {id:'warung',n:'Warung & cabang',built:s=>s.p5.b.includes('warung'),layani:15000,x:2495,y:2725},
 {id:'kos',n:'Kos-kosan',built:s=>s.usaha.kos>0,layani:8000,x:1460,y:2745},
 {id:'kolam',n:'Kolam budidaya',built:s=>s.usaha.kolam>0,layani:6000,x:1680,y:1685},
 {id:'pabrik',n:'Pabrik tahu tempe',built:s=>s.usaha.pabrik>0,layani:10000,x:1500,y:1145},
 {id:'pmc',n:'Usaha pemancingan',built:s=>s.usaha.pmc>0,layani:12000,x:3000,y:1935},
 {id:'las',n:'Bengkel Las',built:s=>s.usaha.las>0,layani:20000,x:750,y:3325},
 {id:'salon',n:'Salon Kecantikan',built:s=>s.usaha.salon>0,layani:15000,x:1100,y:3325},
 {id:'laundry',n:'Laundry Kiloan',built:s=>s.usaha.laundry>0,layani:12000,x:2450,y:3325},
 {id:'homestay',n:'Homestay',built:s=>s.usaha.homestay>0,layani:15000,x:350,y:1015},
 {id:'rukodesa',n:'Ruko Sukamaju (perumahan baru)',built:s=>s.usaha.rukoDesa>0,layani:18000,x:3280,y:5065},
 {id:'kota',n:'Bisnis kota (toko mal & ruko)',built:s=>s.usaha.tokoKota>0||s.usaha.ruko>0,layani:25000,x:5050,y:1365},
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
  return Math.round((POKOK+tunjangan)*(1-RUMAH_DISKON[s.usaha.rumahKar])/500)*500;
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
  const berikut=u.rumahKar<5?RUMAH_KAR[u.rumahKar]:undefined;
  sheet('Asisten pribadi',
    u.asisten
      ?`1 asisten pribadi mengerjakan semuanya di ${usahaAktif.length} usahamu (${usahaAktif.map(b=>b.n).join(', ')||'belum ada usaha'}).<br>`+
       `Mode <b>${u.asistenAuto?'otomatis semua':'manual'}</b> · Gaji <b>${rp(gajiAsisten(s))}/hari</b> (pokok ${rp(POKOK)} + tunjangan ${tugas.length} tugas aktif${u.rumahKar?`, diskon rumah level ${u.rumahKar}/5 sebesar ${Math.round(RUMAH_DISKON[u.rumahKar]*100)}%`:''}), dibayar tiap pagi. Ia tidak mengikuti kamu dan tidak bekerja tiba-tiba: layaknya NPC ia <b>berjalan</b> ke pasar/toko untuk belanja, lalu ke usaha untuk mengantar stok dan bekerja di sana (label di atas kepalanya menunjukkan tujuan & tugasnya), berkeliling antar usaha yang dibangun, dan pulang istirahat malam hari. Hasil kerja baru masuk setelah ia sampai dan selesai bekerja di tempat.<br>`+
       `Fasilitas rumah di lahanmu: ${u.rumahKar?`${bintang(u.rumahKar)} ${RUMAH_KAR[u.rumahKar-1].n} level ${u.rumahKar}/5 — asisten tinggal di lahanmu, diskon gaji ${Math.round(RUMAH_DISKON[u.rumahKar]*100)}%, jalan/kerja +${Math.round((RUMAH_KECEPATAN[u.rumahKar]-1)*100)}% lebih cepat${RUMAH_BELANJA[u.rumahKar]?`, belanja bahan diskon ${Math.round(RUMAH_BELANJA[u.rumahKar]*100)}%`:''}, dan betah (tidak berhenti saat gaji kurang)`:'belum ada — bangun rumah asisten di lahanmu (sampai level 5: diskon gaji maks 20%, kecepatan maks +15%)'}.<br>`+
       `<small>Ketuk tugas untuk aktif/mati, gaji menyesuaikan. Laporan kerja terakhir: ${u.karLaporan||'belum ada — asisten bekerja tiap pagi.'}</small>`
      :`Cukup <b>1 karyawan asisten pribadi</b> yang mengerjakan semuanya di semua usahamu: beli bahan, bersih-bersih, memberi pakan, antar paket, masak/produksi, promosi, jaga, kasir — sesuai kebutuhan, tiap pagi.<br>`+
       `Gaji pokok ${rp(POKOK)}/hari + tunjangan tugas aktif (semua tugas ${rp(gajiAsisten(s))}/hari). Rekrut sekali ${rp(REKRUT)}.`,
    u.asisten?cells:[],
    [...(!u.asisten?[[`Rekrut asisten pribadi ${rp(REKRUT)}`,()=>{if(s.money<REKRUT)return say('Uang kurang.');s.money-=REKRUT;s.spent+=REKRUT;u.modal+=REKRUT;u.asisten=1;u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);s.p5.rep+=3;log(s,`Rekrut asisten pribadi -${rp(REKRUT)}`);save();say('Asisten pribadi mulai bekerja! Ia berjalan sendiri ke pasar/usaha sesuai tugas, tidak mengikuti kamu.');redo()}] as [string,()=>void]]:[]),
     ...(u.asisten?[[`Otomatis semua: ${u.asistenAuto?'AKTIF':'nonaktif'} (ketuk ubah)`,()=>{u.asistenAuto=u.asistenAuto?0:1;if(u.asistenAuto)u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();say(u.asistenAuto?'Otomatis semua AKTIF: asisten mengecek kebutuhan dan mengerjakan semuanya sendiri.':'Otomatis semua nonaktif: tugas manual sesuai pilihan.');panelAsisten(sc,s,say,redo,back)}] as [string,()=>void],
                    ['Ketik perintah bebas',()=>panelPerintah(sc,s,say,redo,()=>panelAsisten(sc,s,say,redo,back))] as [string,()=>void],
                    ['Aktifkan SEMUA tugas',()=>{u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();say(`Semua tugas aktif. Gaji ${rp(gajiAsisten(s))}/hari.`);panelAsisten(sc,s,say,redo,back)}] as [string,()=>void],
                    ['Lepas asisten pribadi',()=>{u.asisten=0;save();say('Asisten pribadi dilepas.');redo()}] as [string,()=>void]]:[]),
     ...(berikut?[[`${u.rumahKar?'Naikkan':'Bangun'} ${berikut.n} level ${u.rumahKar+1}/5 di lahan ${rp(berikut.harga)} (diskon gaji ${Math.round(RUMAH_DISKON[u.rumahKar+1]*100)}% · kecepatan +${Math.round((RUMAH_KECEPATAN[u.rumahKar+1]-1)*100)}%${RUMAH_BELANJA[u.rumahKar+1]?` · belanja bahan -${Math.round(RUMAH_BELANJA[u.rumahKar+1]*100)}%`:''})`,()=>{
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
    <p>Ketik perintah apa saja, asisten berjalan ke tujuannya lalu mengerjakannya di tempat (hasil tidak tiba-tiba). Contoh: <b>beli kedelai 10</b> · <b>bersihkan semua</b> · <b>beri pakan ternak</b> · <b>antar paket</b> · <b>masak menu</b> · <b>siram tanaman</b> · <b>promosi</b> · <b>jaga malam</b> · <b>kerja semua</b> · <b>isi bensin</b> · <b>servis kendaraan</b> · <b>laporan</b></p>`;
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
// ---- visual rumah asisten + figur asisten bekerja di lokasi usaha (tidak mengikuti pemain) ----
export const RUMAH_KAR_POS={x:2225,y:2405};
export function makeKaryawan(sc:Phaser.Scene,s:Save,say:(t:string)=>void,getPlayer:()=>{x:number;y:number;room?:boolean}=()=>({x:s.x,y:s.y}),nav?:Nav){
  const u=s.usaha,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const redo=()=>{save();muatLalu('Membangun…',()=>sc.scene.restart(s))};
  // migrasi save lama: karyawan per usaha menjadi 1 asisten pribadi
  const lama=u.karyawan+u.kosKar+u.kolamKar+u.pabrikKar+u.pmcKaryawan+u.lasKar+u.salonKar+u.laundryKar+u.homestayKar+u.kotaKar;
  if(lama>0&&!u.asisten){u.asisten=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t)}
  if(u.asisten){u.karyawan=u.kosKar=u.kolamKar=u.pabrikKar=u.pmcKaryawan=u.lasKar=u.salonKar=u.laundryKar=u.homestayKar=u.kotaKar=0}
  // clone rig NPC Claude awal (hero): frame jalan/kerja/kedip sama seperti warga
  const asistenKey=(dir:number,f:number)=>{const k=`asisten_${dir}${f}`;
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,f,'#2a7a6a','#3a3f6a','',2),DPR);return k};
  // ---- asisten layaknya NPC: berjalan (pathfinding Nav yang sama dengan warga)
  // ke pasar/toko/usaha, bekerja di tempat, hasil baru diterapkan setelah sampai.
  // Tidak mengikuti pemain, tidak selesai tiba-tiba.
  const TEMPAT={pasar:{x:1290,y:855,n:'Pasar Desa'},toko:{x:1665,y:545,n:'Toko Tani'},
    terminal:{x:1050,y:2895,n:'Terminal'},bengkel:{x:1280,y:2325,n:'Bengkel'},
    ternak:{x:1620,y:2360,n:'Peternakan'},sawah:{x:700,y:1120,n:'Sawah'},lapangan:{x:380,y:2280,n:'Lapangan'}};
  const rumahPos=()=>u.rumahKar&&s.p5.land?{x:RUMAH_KAR_POS.x+90,y:RUMAH_KAR_POS.y+34,n:'rumah asisten'}
    :{x:s.p5.land?2380:900,y:s.p5.land?2700:2320,n:s.p5.land?'lahanmu':'Balai Desa'};
  const posUsaha=(b:Biz)=>b.id==='kota'?TEMPAT.terminal:{x:b.x,y:b.y,n:b.n};
  interface Tahap{x:number;y:number;nama:string;label:string;kerja?:()=>string|void;durasi?:number}
  interface Job{tahap:Tahap[]}
  let antrian:Job[]=[],jobKini:Job|undefined,tahapKini=0,jalur:P[]=[],fase:'jalan'|'kerja'|'patroli'='patroli',kerjaT=0;
  let laporanAntrian:string[]=[],selesaiAntrian:(()=>void)|undefined;
  let asistenPos={x:rumahPos().x,y:rumahPos().y},asistenLabelKini='',patroliTujuan={x:asistenPos.x,y:asistenPos.y},patroliJeda=0,patroliKunci='';
  const asistenImg=u.asisten?sc.add.image(asistenPos.x,asistenPos.y,asistenKey(0,0)).setOrigin(.5,.91).setScale(1/DPR).setDepth(asistenPos.y):undefined;
  const asistenLabel=u.asisten?sc.add.text(asistenPos.x,asistenPos.y-118,'Asisten',{fontFamily:'Verdana',fontSize:'11px',color:'#ffedb8',backgroundColor:'#2a5a4a',padding:{x:5,y:2}}).setOrigin(.5).setDepth(asistenPos.y+40):undefined;
  const setLabel=(txt:string)=>{asistenLabelKini=txt}; // teks diterapkan saat terlihat (1.40)
  const buatJalur=(x:number,y:number)=>{jalur=nav?nav.path([asistenPos.x,asistenPos.y],[x,y]):[[x,y]]};
  function mulaiTahap(){const th=jobKini!.tahap[tahapKini];fase='jalan';buatJalur(th.x,th.y);
    setLabel(`Asisten · jalan ke ${th.nama} — ${th.label}`)}
  function mulaiJob(){jobKini=antrian.shift();tahapKini=0;if(jobKini)mulaiTahap()}
  function antreBanyak(jobs:Job[],selesai?:()=>void){
    if(!jobs.length){selesai?.();return}
    antrian.push(...jobs);
    if(selesai){const prev=selesaiAntrian;selesaiAntrian=()=>{prev?.();selesai()}}
    if(!jobKini)mulaiJob();
  }
  const perluBelanja=(b:Biz)=>b.id==='warung'?Object.values(s.p5.shop).reduce((a,n)=>a+n,0)<25
    :b.id==='pabrik'?has('kedelai')<10:b.id==='kolam'?has('pakan')<2
    :b.id==='pmc'?u.pmcStok<PMC_KAP[u.pmc]*.4:s.day%2===0;
  const tokoUntuk=(b:Biz)=>['warung','pabrik','kolam'].includes(b.id)?TEMPAT.toko:TEMPAT.pasar;
  // satu job per usaha: belanja dulu ke toko/pasar bila perlu, antar ke usaha, kerja di sana
  function jobUsaha(b:Biz,tugas:TugasId[],state:{pakanTernak:boolean;rawat:boolean}):Job{
    const pos=posUsaha(b),tahap:Tahap[]=[];
    const namaTugas=tugas.length===1?TUGAS.find(([k])=>k===tugas[0])?.[1]??'bekerja':'kerja harian';
    if(tugas.includes('beli')&&perluBelanja(b)){const toko=tokoUntuk(b);
      tahap.push({x:toko.x,y:toko.y,nama:toko.n,label:`belanja bahan/stok ${b.n}`,durasi:3})}
    if(tugas.length===1&&tugas[0]==='antar'&&b.id==='warung'&&u.paket.length){
      tahap.push({x:pos.x,y:pos.y,nama:pos.n,label:'ambil paket online',durasi:2});
      tahap.push({x:TEMPAT.terminal.x,y:TEMPAT.terminal.y,nama:TEMPAT.terminal.n,label:'antar paket online',
        kerja:()=>kerjaUsaha(b,tugas,state)});
    }else if(tugas.length===1&&tugas[0]==='promosi'){
      tahap.push({x:TEMPAT.pasar.x,y:TEMPAT.pasar.y,nama:TEMPAT.pasar.n,label:`promosi ${b.n}`,durasi:3});
      tahap.push({x:pos.x,y:pos.y,nama:pos.n,label:namaTugas,kerja:()=>kerjaUsaha(b,tugas,state)});
    }else tahap.push({x:pos.x,y:pos.y,nama:pos.n,label:namaTugas,kerja:()=>kerjaUsaha(b,tugas,state)});
    return{tahap};
  }
  function antreKerja(only?:TugasId):string{
    if(!u.asisten)return 'Belum ada asisten pribadi.';
    const tugas=only?[only]:tugasAsisten(s),state={pakanTernak:false,rawat:false};
    let aktif=BIZ.filter(b=>b.built(s));
    if(only==='beli'){const perlu=aktif.filter(perluBelanja);if(perlu.length)aktif=perlu}
    if(only==='pakan')aktif=aktif.filter(b=>['kolam','pmc'].includes(b.id));
    const jobs=aktif.map(b=>jobUsaha(b,tugas,state));
    if(only==='pakan'&&s.p4.animals.length&&!jobs.length)
      jobs.push({tahap:[{x:TEMPAT.ternak.x,y:TEMPAT.ternak.y,nama:TEMPAT.ternak.n,label:'memberi pakan ternak',
        kerja:()=>{let m=0;for(const a of s.p4.animals)if(a.fed!==s.day){a.fed=s.day;a.happy=Math.min(100,a.happy+10);m++}
          return m?`Peternakan: ${m} ternak diberi pakan`:''}}]});
    if(only==='rawat'&&!jobs.length){const t=s.p5.land?{x:2380,y:2400,n:'lahanmu'}:TEMPAT.sawah;
      jobs.push({tahap:[{x:t.x,y:t.y,nama:t.n,label:'siram tanaman & rawat hewan',
        kerja:()=>{let siram=0;for(const p of s.plots)if(p.c&&p.w<=0){p.w=2;siram++}
          return siram?`${siram} tanaman disiram`:'tanaman & hewan dirawat'}}]})}
    if(!jobs.length)return 'Belum ada usaha yang dibangun untuk dikerjakan.';
    const tujuan=jobs.map(j=>j.tahap[0].nama).filter((v,i,a)=>a.indexOf(v)===i).join(' → ');
    antreBanyak(jobs,()=>{
      const hasil=laporanAntrian.filter(Boolean);laporanAntrian=[];
      if(!only&&hasil.length){u.karLaporan=hasil.join(' · ');save()}
      say(hasil.length?('Asisten selesai: '+hasil[0]+(hasil.length>1?` (+${hasil.length-1} usaha lain)`:''))
        :'Asisten selesai berkeliling, tidak ada yang perlu dikerjakan.');
    });
    return `Siap, saya jalan sekarang: ${tujuan}. Hasilnya setelah saya sampai dan selesai bekerja di tempat ya.`;
  }
  // rumah asisten di lahan pemain
  if(u.rumahKar&&s.p5.land){
    const lvl=u.rumahKar;
    tex(sc,'rumah-karyawan',300,240,c=>{
      soft(c,150,228,132,12);
      c.fillStyle=lvl>=2?'#efe3c8':'#d9b98a';c.fillRect(42,102,216,118);material(c,42,102,216,118,lvl>=2?'bata':'papan');facet(c,42,102,216,118);
      c.fillStyle='#c9b088';c.fillRect(36,214,228,10);
      roofTiles(c,20,48,260,62,lvl>=5?'#1f5a7a':lvl>=3?'#2a6a8a':'#a03a2a');
      const kamar=lvl+1;
      for(let i=0;i<kamar;i++){const w=kamar>4?26:34,x=42+(216/kamar)*(i+.5)-w/2;
        c.fillStyle='#5b381c';c.fillRect(x-3,126,w+6,44);c.fillStyle='#ffd98a';c.fillRect(x,129,w,38);
        c.fillStyle='#5b381c';c.fillRect(x+w/2-1,129,3,38);
        c.fillStyle='#7a4a2a';c.beginPath();c.arc(x+w/2,158,6,0,7);c.fill()}
      c.fillStyle='#6a4526';c.fillRect(132,176,36,44);material(c,132,176,36,44,'papan');
      c.fillStyle='#f0c430';c.beginPath();c.arc(160,198,3.5,0,7);c.fill();
      c.strokeStyle='#4d3a2a';c.lineWidth=2;c.beginPath();c.moveTo(44,186);c.lineTo(116,186);c.stroke();
      ['#2f6f8f','#d9a13b','#b8433a'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(52+i*22,188,16,22)});
      c.fillStyle='#3a7a3a';for(const x of[52,238]){c.beginPath();c.arc(x,216,13,0,7);c.fill()}
      if(lvl>=4){for(const x of[30,262]){c.fillStyle='#4d3a2a';c.fillRect(x-2,168,4,48);c.fillStyle='#ffd98a';c.beginPath();c.arc(x,162,7,0,7);c.fill()}}
      if(lvl>=5){c.fillStyle='#8a5a30';for(let i=0;i<9;i++)c.fillRect(36+i*28,222,5,14);c.fillRect(32,226,236,4)}
      c.fillStyle='#4d2f17';c.beginPath();c.roundRect(66,74,168,30,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(70,78,160,22);
      c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText('RUMAH ASISTEN',150,93,154);
    });
    sc.add.image(RUMAH_KAR_POS.x,RUMAH_KAR_POS.y,'rumah-karyawan').setOrigin(.5,.95).setDepth(RUMAH_KAR_POS.y).setScale([0,.9,.96,1,1.03,1.06][lvl]);
    sc.add.text(RUMAH_KAR_POS.x,RUMAH_KAR_POS.y+26,`${bintang(lvl)} ${RUMAH_KAR[lvl-1].n} level ${lvl}/5${u.asisten?' · ditinggali asistenmu':''}`,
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
  const belanja=(n:number,why:string)=>{const bayar=Math.round(n*(1-RUMAH_BELANJA[u.rumahKar])/500)*500;
    if(s.money<bayar)return false;s.money-=bayar;s.spent+=bayar;log(s,`${why} -${rp(bayar)}`);return true};
  // ---- kerja per usaha: hanya dijalankan saat asisten sudah sampai di lokasi
  // dan selesai animasi bekerja (tidak tiba-tiba dari jauh) ----
  const levelBiz=(b:Biz)=>b.id==='warung'?(u.cabangKota||1):b.id==='kos'?u.kos:b.id==='kolam'?u.kolam:b.id==='pabrik'?u.pabrik:b.id==='pmc'?u.pmc:1;
  function kerjaUsaha(b:Biz,tugas:TugasId[],state:{pakanTernak:boolean;rawat:boolean}):string{
      const hasil:string[]=[],layani=Math.round(b.layani*FAKTOR_LEVEL[levelBiz(b)]/500)*500;
      for(const t of tugas){
        if(t==='layani'){kredit(b.id,layani,`Asisten melayani ${b.n.toLowerCase()}`);hasil.push(`melayani +${rp(layani)}`)}
        else if(t==='beli'){
          // sesuai kebutuhan: hanya belanja bila stok/bahan mulai habis
          if(b.id==='warung'){const stok=Object.values(s.p5.shop).reduce((a,n)=>a+n,0);
            if(stok<25&&belanja(20000,'Asisten beli stok warung')){for(const k of['nasi','gorengan','teh','kopi'])s.p5.shop[k]=(s.p5.shop[k]??0)+5;hasil.push('stok warung diisi')}}
          else if(b.id==='pabrik'){if(has('kedelai')<10&&belanja(20000,'Asisten beli kedelai')){s.inv.kedelai=has('kedelai')+8;hasil.push('kedelai +8')}}
          else if(b.id==='kolam'){if(has('pakan')<2&&belanja(20000,'Asisten beli pakan kolam')){s.inv.pakan=has('pakan')+2;hasil.push('pakan +2')}}
          else if(b.id==='pmc'){const kap=PMC_KAP[u.pmc];
            if(u.pmcStok<kap*.4&&belanja(20000,'Asisten tebar stok ikan')){const tambah=Math.min([0,10,14,17,19,21][u.pmc],kap-u.pmcStok);u.pmcStok+=tambah;hasil.push(`stok ikan +${tambah}`)}}
          else if(s.day%2===0&&belanja(15000,`Asisten beli bahan ${b.n.toLowerCase()}`)){const bonus=Math.round(b.layani*.6);kredit(b.id,bonus,`Bahan ${b.n.toLowerCase()} siap`);hasil.push('bahan siap')}
        }
        else if(t==='bersih'){s.p5.rep+=1;kredit(b.id,5000,`Asisten bersih-bersih ${b.n.toLowerCase()}`);hasil.push('bersih-bersih')}
        else if(t==='pakan'){
          if(b.id==='kolam'&&u.ikanJumlah){u.ikanPakan=s.day;hasil.push('ikan kolam diberi pakan')}
          else if(b.id==='pmc')hasil.push('ikan pemancingan diberi pakan');
          if(!state.pakanTernak&&s.p4.animals.length){state.pakanTernak=true;let m=0;
            for(const a of s.p4.animals)if(a.fed!==s.day){a.fed=s.day;a.happy=Math.min(100,a.happy+10);a.health=Math.min(100,a.health+5);m++}
            if(m)hasil.push(`${m} ternak diberi pakan`)}
        }
        else if(t==='antar'){
          if(b.id==='warung'&&u.paket.length){const total=u.paket.reduce((a,p)=>a+p.bayar,0),jml=u.paket.length;u.paket=[];u.terjual+=jml;u.rating=Math.min(5,u.rating+.1);kredit(b.id,total,'Asisten antar paket online');hasil.push(`${jml} paket diantar +${rp(total)}`)}
          else{kredit(b.id,8000,`Asisten antar pesanan ${b.n.toLowerCase()}`);hasil.push('antar pesanan')}
        }
        else if(t==='rawat'&&!state.rawat){state.rawat=true;let siram=0;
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
            const batch=PABRIK_BATCH[u.pabrik];let buat=0;
            while(u.produksi<batch&&has('kedelai')>0&&buat<[0,3,4,5,5,6][u.pabrik]){s.inv.kedelai--;if(s.inv.kedelai<=0)delete s.inv.kedelai;
              const k=buat%2?'tempe':'tahu';s.inv[k]=has(k)+2+(u.merek?1:0)+(Math.random()<PABRIK_EKSTRA[u.pabrik]?1:0);u.produksi++;buat++}
            hasil.push(buat?`produksi ${buat} batch tahu/tempe`:'produksi siap')}
          else{kredit(b.id,Math.round(b.layani*.8),`Asisten jasa ekstra ${b.n.toLowerCase()}`);hasil.push('jasa ekstra')}
        }
        else if(t==='promosi'){s.p5.rep+=2;
          if(b.id==='kos'){const kamar=KOS_KAMAR[u.kos];if(u.penghuni<kamar){u.penghuni++;hasil.push('promosi: penghuni baru masuk')}else hasil.push('promosi kos')}
          else{kredit(b.id,7000,`Promosi asisten ${b.n.toLowerCase()}`);hasil.push('promosi')}
        }
        else if(t==='catat'){u.rating=Math.min(5,u.rating+.05);kredit(b.id,4000,`Asisten kasir & pembukuan ${b.n.toLowerCase()}`);hasil.push('kasir & pembukuan')}
      }
      return hasil.length?`${b.n}: ${hasil.join(', ')}`:'';
  }
  // ---- ketik perintah bebas ----
  function perintah(teksAsli:string):string{
    if(!u.asisten)return 'Rekrut asisten pribadi dulu di panel Asisten pribadi.';
    const teks=teksAsli.toLowerCase();
    const jamKini=s.day*24+Math.floor(s.minutes/60);
    const siap=(t:TugasId)=>{const k='cmd_'+t;if((s.stock[k]??-99)>=jamKini-1)return false;s.stock[k]=jamKini;return true};
    const kerja=(t:TugasId,nama:string)=>{if(!siap(t))return `Baru saja ${nama}. Tunggu sekitar 1 jam game lagi ya.`;
      return antreKerja(t)};
    if(/isi bensin|bensin/.test(teks)){
      const v=s.p5.v.find(v=>v.k!=='sepeda'&&v.fuel<99);
      if(!v)return 'Semua kendaraan bensinnya penuh, atau belum punya kendaraan bermesin.';
      const biaya=Math.ceil(100-v.fuel)*200+10000;
      if(s.money<biaya)return `Uang kurang untuk antar bensin (${rp(biaya)} termasuk jasa antar).`;
      antreBanyak([{tahap:[
        {x:TEMPAT.bengkel.x,y:TEMPAT.bengkel.y,nama:TEMPAT.bengkel.n,label:'beli bensin',durasi:3,
          kerja:()=>{if(s.money<biaya)return 'Uang kurang, bensin batal dibeli.';
            s.money-=biaya;s.spent+=biaya;log(s,`Asisten beli bensin di bengkel -${rp(biaya)}`);save();return ''}},
        {x:v.x,y:v.y+30,nama:'kendaraanmu',label:'isi bensin kendaraan',
          kerja:()=>{v.fuel=100;save();return `Bensin ${v.k} diisi penuh (${rp(biaya)} termasuk jasa antar)`}}]}],
        ()=>{const h=laporanAntrian.filter(Boolean);laporanAntrian=[];if(h.length)say('Asisten selesai: '+h[0])});
      return `Siap, saya jalan ke Bengkel beli bensin, lalu antar ke kendaraanmu (${rp(biaya)}).`;}
    if(/servis/.test(teks)){
      const v=s.p5.v.find(v=>v.k!=='sepeda'&&(s.p9.wear[v.k]??0)>0);
      if(!v)return 'Semua kendaraan kondisinya baik, belum perlu servis.';
      const aus=Math.round(s.p9.wear[v.k]??0),biaya=10000+aus*500+10000;
      if(s.money<biaya)return `Uang kurang untuk servis berkala (${rp(biaya)} termasuk jasa antar).`;
      antreBanyak([{tahap:[
        {x:TEMPAT.bengkel.x,y:TEMPAT.bengkel.y,nama:TEMPAT.bengkel.n,label:'panggil montir servis',durasi:3},
        {x:v.x,y:v.y+30,nama:'kendaraanmu',label:'servis kendaraan',
          kerja:()=>{if(s.money<biaya)return 'Uang kurang, servis batal.';
            s.money-=biaya;s.spent+=biaya;s.p9.wear[v.k]=0;u.servisHari[v.k]=s.day;
            log(s,`Asisten servis kendaraan -${rp(biaya)}`);save();
            return `${v.k} selesai servis berkala, aus ${aus}% jadi 0% (${rp(biaya)})`}}]}],
        ()=>{const h=laporanAntrian.filter(Boolean);laporanAntrian=[];if(h.length)say('Asisten selesai: '+h[0])});
      return `Siap, saya jalan ke Bengkel panggil montir, lalu servis kendaraanmu (${rp(biaya)}).`;}
    if(/laporan|catatan kerja/.test(teks))return u.karLaporan||'Belum ada laporan. Asisten bekerja tiap pagi.';
    if(/gaji/.test(teks))return `Gaji asisten ${rp(gajiAsisten(s))}/hari (pokok ${rp(POKOK)} + tunjangan ${tugasAsisten(s).length} tugas${u.rumahKar?`, diskon rumah level ${u.rumahKar}/5 ${Math.round(RUMAH_DISKON[u.rumahKar]*100)}%`:''}).`;
    if(/otomatis/.test(teks)){u.asistenAuto=1;u.tugasKar['asisten']=TUGAS.map(([t])=>t);save();
      return 'Otomatis semua AKTIF. Asisten mengecek kebutuhan dan mengerjakan semuanya sendiri.'}
    if(/semua|kerja|bereskan|urus/.test(teks)&&!/beli|bersih|pakan|antar|masak|promosi|jaga|siram|layani|catat/.test(teks)){
      if(!siap('layani'))return 'Asisten baru saja bekerja menyeluruh. Tunggu sekitar 1 jam game lagi.';
      return antreKerja()}
    if(/beli|belanja/.test(teks)){
      // beli barang tertentu: "beli kedelai 10", "beli pakan 5", "beli nasi 3"
      const jumlah=Math.min(50,parseInt(teks.match(/\d+/)?.[0]??'5')||5);
      const kunci=Object.keys(items).find(k=>items[k].buy&&(teks.includes(k)||teks.includes(items[k].n.toLowerCase())));
      if(kunci){const biaya=items[kunci].buy!*jumlah;
        if(s.money<biaya)return `Uang kurang untuk beli ${items[kunci].n} x${jumlah} (${rp(biaya)}).`;
        const pulang=rumahPos();
        antreBanyak([{tahap:[
          {x:TEMPAT.toko.x,y:TEMPAT.toko.y,nama:TEMPAT.toko.n,label:`belanja ${items[kunci].n} x${jumlah}`,durasi:3,
            kerja:()=>{if(s.money<biaya)return 'Uang kurang, belanja batal.';
              s.money-=biaya;s.spent+=biaya;log(s,`Asisten belanja ${items[kunci].n} x${jumlah} di Toko Tani -${rp(biaya)}`);save();return ''}},
          {x:pulang.x,y:pulang.y,nama:pulang.n,label:`antar ${items[kunci].n} pulang`,
            kerja:()=>{s.inv[kunci]=has(kunci)+jumlah;save();
              return `${items[kunci].n} x${jumlah} sudah dibeli di Toko Tani dan diantar pulang, masuk Tas (${rp(biaya)})`}}]}],
          ()=>{const h=laporanAntrian.filter(Boolean);laporanAntrian=[];if(h.length)say('Asisten selesai: '+h[0])});
        return `Siap, saya jalan ke Toko Tani beli ${items[kunci].n} x${jumlah} (${rp(biaya)}), lalu saya antar pulang.`}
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
    say('Asisten otomatis: '+perlu.join(', ')+' — ia jalan ke tujuannya sekarang.');
    if(u.paket.length)antreKerja('antar');
    if(s.p5.b.includes('warung')&&Object.values(s.p5.shop).reduce((a,n)=>a+n,0)<10)antreKerja('beli');
    if((u.ikanJumlah&&u.ikanPakan!==s.day)||s.p4.animals.some(a=>a.fed!==s.day))antreKerja('pakan');
    if(s.plots.some(p=>p.c&&p.w<=0))antreKerja('rawat');
  }
  let clock=0;
  function tick(dt:number){
    // 1.40: setelah restart scene objek lama sudah hancur; jangan sentuh lagi
    if(asistenImg&&asistenLabel&&asistenImg.scene&&asistenLabel.scene){
      const room=getPlayer().room;
      // ikuti jalur pathfinding seperti NPC warga
      const jalan=(speed:number):[number,number]|undefined=>{
        while(jalur.length&&Math.hypot(jalur[0][0]-asistenPos.x,jalur[0][1]-asistenPos.y)<=4)jalur.shift();
        if(!jalur.length)return undefined;
        const[tx,ty]=jalur[0],dx=tx-asistenPos.x,dy=ty-asistenPos.y,dist=Math.hypot(dx,dy);
        const step=Math.min(dist,speed*dt);asistenPos.x+=dx/dist*step;asistenPos.y+=dy/dist*step;
        return[Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0),1+2*(Math.floor(sc.time.now/170)%4)];
      };
      let dir=0,f=0;
      if(jobKini){
        const th=jobKini.tahap[tahapKini];
        if(fase==='jalan'){const gerak=jalan(205*RUMAH_KECEPATAN[u.rumahKar]);
          if(gerak)[dir,f]=gerak;
          else{fase='kerja';kerjaT=(th.durasi??3.2)/RUMAH_KECEPATAN[u.rumahKar];setLabel(`Asisten · ${th.label} di ${th.nama}`)}}
        else{ // fase kerja di tempat
          f=Math.floor(sc.time.now/900)%3===2?BLINK:WORK+(Math.floor(sc.time.now/450)%2);
          if((kerjaT-=dt)<=0){
            const hasil=th.kerja?.();if(hasil)laporanAntrian.push(hasil);save();
            tahapKini++;
            if(tahapKini<jobKini.tahap.length)mulaiTahap();
            else{jobKini=undefined;fase='patroli';patroliKunci='';
              if(antrian.length)mulaiJob();
              else{const cb=selesaiAntrian;selesaiAntrian=undefined;cb?.()}}
          }
        }
      }else{
        // rutin: jalan berkeliling antar usaha yang dibangun (malam pulang),
        // patroli titik kecil + animasi kerja di halaman usaha
        const jam=s.minutes/60,aktif=BIZ.filter(b=>b.built(s));
        const malam=jam>=21||jam<6;
        const tujuan=malam||!aktif.length?{...rumahPos(),label:malam?'istirahat':'menunggu usaha dibangun'}
          :(()=>{const b=aktif[Math.floor(s.minutes/20)%aktif.length],pos=posUsaha(b);
              const tugas=tugasAsisten(s),slot=Math.floor(s.minutes/20);
              return{x:pos.x,y:pos.y,n:pos.n,
                label:tugas.length?TUGAS.find(([k])=>k===tugas[slot%tugas.length])?.[1]??'bekerja':'siaga'}})();
        const kunci=`${tujuan.n}|${tujuan.label}`;
        if(kunci!==patroliKunci){patroliKunci=kunci;patroliTujuan={x:tujuan.x,y:tujuan.y};buatJalur(tujuan.x,tujuan.y);
          setLabel(`Asisten · jalan ke ${tujuan.n} — ${tujuan.label}`)}
        const gerak=jalan(175*RUMAH_KECEPATAN[u.rumahKar]);
        if(gerak)[dir,f]=gerak;
        else{setLabel(`Asisten · ${tujuan.label} di ${tujuan.n}`);
          f=Math.floor(sc.time.now/900)%3===2?BLINK:WORK+(Math.floor(sc.time.now/450)%2);
          patroliJeda-=dt;
          if(patroliJeda<=0){patroliJeda=4+((s.day*7+Math.floor(s.minutes))%4);
            const titik=[[0,0],[-56,14],[56,14],[-30,34],[30,34]];
            const[ox,oy]=titik[Math.floor(sc.time.now/4000)%titik.length];
            buatJalur(tujuan.x+ox,tujuan.y+oy)}}
      }
      const pl=getPlayer(),seen=!room&&Math.abs(asistenPos.x-pl.x)<760&&Math.abs(asistenPos.y-pl.y)<560;
      asistenImg.setVisible(seen);asistenLabel.setVisible(seen);
      if(seen){if(asistenLabel.text!==asistenLabelKini)asistenLabel.setText(asistenLabelKini);
        const key=asistenKey(dir,f);
        if(asistenImg.texture.key!==key)asistenImg.setTexture(key);
        asistenImg.setPosition(asistenPos.x,asistenPos.y).setDepth(asistenPos.y);
        asistenLabel.setPosition(asistenPos.x,asistenPos.y-118).setDepth(asistenPos.y+40)}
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
      antreKerja();save()}
  }
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    if(u.asisten&&Math.hypot(x-asistenPos.x,y-asistenPos.y)<80)
      return{label:'Asisten pribadi (sedang bekerja)',run:()=>panelAsisten(sc,s,say,redo,()=>{})};
    if(u.rumahKar&&s.p5.land&&Math.hypot(x-RUMAH_KAR_POS.x,y-RUMAH_KAR_POS.y)<120)
      return{label:`Rumah asisten ${bintang(u.rumahKar)} level ${u.rumahKar}/5`,run:()=>panelAsisten(sc,s,say,redo,()=>{})};
  }
  return{tick,find,panel:()=>panelAsisten(sc,s,say,redo,()=>{})};
}
