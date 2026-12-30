// Misi harian tiap NPC. Logika murni (tanpa Phaser) supaya bisa diuji.
import type {Save} from './save';
import {items} from './items';
export interface M{d:number;st:1|2;v:number;sent?:number}
export interface Q{text:string;need?:[string,number];to?:string;money:number}
export const DARTO='Pak Darto (Petani)';
// per tempat: [barang, jumlah, kalimat], [tujuan antar, kalimat]
const T:Record<string,[string,number,string,string,string]>={
 warung:['cabai',3,'Sambal warung habis.','Bu Aminah','daftar belanja'],
 sawah:['pupuk',1,'Sawah butuh pupuk.',DARTO,'bekal'],sawah2:['pupuk',2,'Petak irigasi mulai kurus.',DARTO,'jadwal air'],
 pasar:['tomat',3,'Lapak kekurangan tomat.','Bu Sri','titipan sayur'],pos:['kopi',1,'Jaga pos, saya mengantuk.','Pak Surya (Kades)','laporan ronda'],
 sekolah:['gorengan',2,'Jam istirahat, perut lapar.','Bu Ratna (Guru)','buku tugas'],masjid:['teh',1,'Haus sehabis menyapu serambi.','Nenek Ijah','salam dan obat gosok'],
 bengkel:['batu',3,'Butuh batu pengganjal.','Pak Udin','kunci motor'],terminal:['nasi',1,'Belum sempat makan.','Pak Herman','karcis titipan'],
 toko:['jagung',3,'Ada pesanan jagung.','Pak Joko','nota benih'],balai:['singkong',3,'Suguhan rapat desa.','Pak Polisi','surat undangan'],
 ternak:['jagung',2,'Ternak perlu pakan tambahan.','Bu Yanti','kabar kandang'],kebun:['batu',2,'Pagar kebun longsor.','Bu Aminah','contoh panen'],
 kolam:['nila',2,'Pesanan ikan belum terpenuhi.','Koh Ahong','pesanan kail'],hutan:['singkong',2,'Bekal masuk hutan.','Nenek Ijah','daun obat'],
 sumur:['pisang',2,'Ingin buah manis.','Kakek Wiryo','air sumur'],lapangan:['teh',2,'Tim kehausan sehabis latihan.','Bu Dewi','pesanan minum']};
export function quest(s:Save,name:string,job:string,v=s.day):Q{
  if(name===DARTO)return{text:'Panen 5 padi kuning di sawah dekat sini, lalu kembali.',money:25000};
  const [k,n,why,to,what]=T[job]??T.pasar;
  if(v%2&&to!==name)return{text:`Antarkan ${what} ke ${to}, lalu kembali ke saya.`,to,money:8000+(job.length%4)*1000};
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
