// Misi harian: hanya beberapa NPC per hari (bergilir), bukan semua warga. Logika murni (tanpa Phaser) supaya bisa diuji.
import type {Save} from './save';
import {items} from './items';
export interface M{d:number;st:1|2;v:number;sent?:number}
export interface Q{text:string;need?:[string,number];to?:string;money:number}
export const DARTO='Pak Darto (Petani)';
// tiap warga: barang, jumlah, alasan, tujuan antar, barang antaran
const T:Record<string,[string,number,string,string,string]>={
 'Bu Sri':['cabai',3,'Sambal warung habis.','Bu Aminah','daftar belanja'],
 'Bu Dewi':['teh',2,'Gelas es teh untuk pelanggan kurang.','Bu Sri','catatan bon'],
 'Bu Aminah':['tomat',3,'Lapak kekurangan tomat.','Bu Sri','titipan sayur'],
 'Bu Endang':['cabai',4,'Cabai dagangan hampir ludes.','Koh Ahong','pesanan karung'],
 'Mpok Lela':['singkong',2,'Mau menggoreng singkong sore ini.','Bu Wati','bungkusan gorengan'],
 'Pak Polisi':['kopi',1,'Jaga pos, saya mengantuk.','Pak Surya (Kades)','laporan ronda'],
 'Dimas (Siswa)':['gorengan',2,'Jam istirahat, perut lapar.','Bu Ratna (Guru)','buku tugas'],
 'Bu Ratna (Guru)':['teh',2,'Haus sehabis mengajar.','Pak Surya (Kades)','undangan rapat wali murid'],
 'Siti':['mangga',1,'Aku mau menggambar buah mangga.','Ayu','krayon pinjaman'],
 'Budiman':['pisang',2,'Bekal sebelum main bola.','Agus','peluit'],
 'Ayu':['nila',1,'Ingin melihat ikan untuk tugas IPA.','Pak Anwar (Nelayan)','pertanyaan soal ikan'],
 'Kakek Wiryo':['teh',1,'Haus sehabis menyapu serambi.','Nenek Ijah','salam dan obat gosok'],
 'Pak Joko':['pupuk',2,'Petak irigasi mulai kurus.','Pak Darto (Petani)','jadwal air'],
 'Bu Wati':['telur',2,'Mau masak bekal sawah.','Pak Joko','rantang bekal'],
 'Mas Eko':['batu',3,'Butuh batu pengganjal.','Pak Udin','kunci motor'],
 'Pak Slamet':['besi',1,'Perlu besi untuk alat ban.','Mas Eko','ban dalam bekas'],
 'Pak Herman':['nasi',1,'Belum sempat makan.','Mbak Rini','jadwal bus'],
 'Mbak Rini':['gorengan',3,'Penumpang menunggu minta camilan.','Pak Herman','karcis titipan'],
 'Pak Udin':['kopi',1,'Ngopi dulu sebelum narik ojek.','Pak Slamet','helm pinjaman'],
 'Koh Ahong':['jagung',3,'Ada pesanan jagung.','Pak Joko','nota benih'],
 'Pak Surya (Kades)':['singkong',3,'Suguhan rapat desa.','Pak Polisi','surat undangan'],
 'Bu Lina':['pisang',2,'Suguhan tamu balai desa.','Bu Dewi','berkas koperasi'],
 'Pak Made':['jagung',2,'Ternak perlu pakan tambahan.','Bu Yanti','kabar kandang'],
 'Mbak Tini':['padi',2,'Bebek minta gabah.','Pak Made','jadwal kandang'],
 'Pak Karjo':['batu',2,'Pagar kebun longsor.','Bu Aminah','contoh panen'],
 'Bu Yanti':['pupuk',1,'Pohon mangga perlu pupuk.','Pak Karjo','bibit cangkok'],
 'Pak Anwar (Nelayan)':['nila',2,'Pesanan ikan belum terpenuhi.','Koh Ahong','pesanan kail'],
 'Bang Rudi':['cacing',4,'Umpan saya habis.','Pak Anwar (Nelayan)','jaring yang sudah ditambal'],
 'Mbah Karto':['singkong',2,'Bekal masuk hutan.','Nenek Ijah','daun obat'],
 'Nenek Ijah':['pisang',2,'Ingin buah manis.','Kakek Wiryo','air sumur'],
 'Agus':['teh',2,'Tim kehausan sehabis latihan.','Bu Dewi','pesanan minum'],
 'Fajar':['nasi',1,'Lapar setelah latihan tendangan.','Budiman','bola cadangan'],
 'Bayu':['jagung',1,'Mau bakar jagung sehabis main.','Fajar','sepatu yang tertinggal'],
};
export function quest(s:Save,name:string,job:string,v=s.day):Q{
  if(name===DARTO)return{text:'Panen 5 padi kuning di sawah dekat sini, lalu kembali.',money:25000};
  const [k,n,why,to,what]=T[name]??T['Bu Aminah'];
  if(v%2)return{text:`Antarkan ${what} ke ${to}, lalu kembali ke saya.`,to,money:8000+(job.length%4)*1000};
  return{text:`${why} Bawakan ${n} ${items[k].n}.`,need:[k,n],money:Math.round(((items[k].buy??items[k].sell??3000)*n*1.5+4000)/500)*500};
}
/** Entri hari ini saja; kemarin hangus. Juga mengadopsi misi Pak Darto dari save lama. */
export function get(s:Save,name:string):M|undefined{
  const m=s.misi[name];
  if(name===DARTO){
    if(m&&m.d!==s.day){delete s.misi[name];s.quest=0;s.padi=0;return}
    if(!m&&s.quest===1)return s.misi[name]={d:s.day,st:1,v:0};
  }
  return m&&m.d===s.day?m:undefined;
}
export const variant=(s:Save,i:number)=>s.day+i;
export function accept(s:Save,name:string,i:number){
  if(get(s,name))return;s.misi[name]={d:s.day,st:1,v:variant(s,i)};
  if(name===DARTO){s.quest=1;s.padi=0}
}
export function ready(s:Save,name:string,job:string){
  const m=get(s,name);if(!m||m.st===2)return false;
  if(name===DARTO)return s.padi>=5;
  const q=quest(s,name,job,m.v);
  return q.need?(s.inv[q.need[0]]??0)>=q.need[1]:!!s.misi[name].sent;
}
export function turnIn(s:Save,name:string,job:string):number{
  if(!ready(s,name,job))return 0;
  const m=s.misi[name],q=quest(s,name,job,m.v);
  if(q.need){const[k,n]=q.need;s.inv[k]-=n;if(s.inv[k]<=0)delete s.inv[k]}
  if(name===DARTO){s.quest=2;s.padi=0}
  m.st=2;s.misiSelesai++;s.money+=q.money;s.earned+=q.money;s.rel[name]=Math.min(100,(s.rel[name]??0)+3);return q.money;
}
/** Nama pemberi yang menunggu kiriman di NPC ini. */
export const waiting=(s:Save,at:string,jobOf:(n:string)=>string)=>Object.keys(s.misi).filter(g=>{const m=get(s,g);return !!m&&m.st===1&&!m.sent&&quest(s,g,jobOf(g),m.v).to===at});

/** Pemberi misi hari ini: 6 warga bergilir deterministik menurut hari. */
export const DAILY=6;
export function daily(day:number,names:string[]):Set<string>{
  const h=(n:string)=>{let x=day*2654435761>>>0;for(const c of n)x=((x^c.charCodeAt(0))*16777619)>>>0;return x};
  return new Set([...names].sort((a,b)=>h(a)-h(b)).slice(0,DAILY));
}
