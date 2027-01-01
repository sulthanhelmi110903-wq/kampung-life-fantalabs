export interface P4{job:{id:number;step:number;end:number}|null;worked:Record<number,number>;done:number;main:number;daily:number;side:string[];ach:string[];harvest:number;rare:number;gift:Record<string,number>;got:Record<string,number>;animals:{k:string;fed:number;happy:number;health:number;ready:number}[];day:number;tut:number}
const newP4=(day=1):P4=>({job:null,worked:{},done:0,main:0,daily:0,side:[],ach:[],harvest:0,rare:0,gift:{},got:{},animals:[],day,tut:0});
export interface P5{v:{k:string;x:number;y:number;fuel:number}[];ride:number;house:number;roof:number;wall:number;up:string[];land:number;b:string[];shop:Record<string,number>;open:number;last:number;income:number;sold:number;rep:number;cook:number;tut:number}
const newP5=():P5=>({v:[],ride:-1,house:0,roof:0,wall:0,up:[],land:0,b:[],shop:{},open:0,last:0,income:0,sold:0,rep:0,cook:0,tut:0});
import {newHidup} from './hidupstate';
import {newU2,U2} from './u2state';
import {newP9,P9} from './p9state';
import {newUsaha,Usaha} from './usahastate';
import {items} from './items';
export interface Save { usaha:Usaha; joran:string; payungPakai:number; p9:P9; hidup:ReturnType<typeof newHidup>; misi:Record<string,import('./misi').M>; koleksi:Record<string,number>; node:Record<string,number>; buff:{k:string;end:number}; hair:number; punya:Record<string,number>; misiSelesai:number; u2:U2; guide:number; p5:P5; p4:P4; name:string; shirt:string; pants:string; x:number; y:number; money:number; stamina:number; minutes:number; hp:number; food:number; water:number; padi:number; quest:number; teh:number; nasi:number; day:number; rel:Record<string,number>; talked:Record<string,number>; inv:Record<string,number>; dur:Record<string,number>; bank:number; log:string[]; spent:number; earned:number; stock:Record<string,number>; stockDay:number; plots:{t:number;c:string;g:number;w:number;p:number}[]; xp:number; farmXp:number; fishXp:number; can:number; tut:number }
export interface Settings { particles:boolean; sound:boolean; zoom:number; vm:number; va:number; vs:number; vu:number; eco:boolean; fps:boolean; quality?:number; gl?:boolean; mini?:number }
const read=<T>(k:string):T|null=>{try{return JSON.parse(localStorage.getItem(k)??'null')}catch{return null}};
const write=(k:string,v:unknown)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{/* penyimpanan diblokir */}};
// buang nilai rusak: tipe harus sama dengan bawaan
function clean(d:any,v:any):any{
  if(typeof d==='number')return Number.isFinite(v)?v:d;
  if(typeof d==='string')return typeof v==='string'?v:d;
  if(Array.isArray(d))return Array.isArray(v)?v.filter(x=>x!=null):d;
  if(d===null)return v&&typeof v==='object'&&Number.isFinite(v.id)&&v.id>=0&&v.id<7?v:null;
  const src=v&&typeof v==='object'&&!Array.isArray(v)?v:{},out:any={...src};
  for(const k in d)out[k]=clean(d[k],src[k]);return out;
}
export const parseSave=(raw:unknown):Save|null=>{
  const s=raw as Save|null;if(!s||typeof s!=='object'||typeof s.name!=='string'||!Number.isFinite(s.money))return null;
  const o=clean(newSave(s.name,s.shirt,s.pants),s) as Save;o.p4.day=Number.isFinite(s.p4?.day)?s.p4.day:o.day;
  // berkas impor/korup: batasi rentang dan buang isi array yang tidak dikenal agar tidak crash
  const clamp=(n:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,Math.floor(n)||0));
  o.p5.land=clamp(o.p5.land,0,5);o.p5.house=clamp(o.p5.house,0,5);o.p5.roof=clamp(o.p5.roof,0,3);o.p5.wall=clamp(o.p5.wall,0,3);
  o.usaha.cabang=clamp(o.usaha.cabang,0,3);o.usaha.tower=clamp(o.usaha.tower,0,5);o.usaha.kos=clamp(o.usaha.kos,0,5);
  o.usaha.kolam=clamp(o.usaha.kolam,0,5);o.usaha.pabrik=clamp(o.usaha.pabrik,0,5);o.usaha.karyawan=clamp(o.usaha.karyawan,0,8);
  o.usaha.penghuni=clamp(o.usaha.penghuni,0,[0,4,8,12,18,24][o.usaha.kos]);
  o.usaha.kosAc=clamp(o.usaha.kosAc,0,1);o.usaha.kosWifi=clamp(o.usaha.kosWifi,0,1);o.usaha.aerator=clamp(o.usaha.aerator,0,1);o.usaha.merek=clamp(o.usaha.merek,0,1);o.usaha.trofi=clamp(o.usaha.trofi,0,999);
  o.usaha.pmc=clamp(o.usaha.pmc,0,5);o.usaha.pmcStok=clamp(o.usaha.pmcStok,0,[0,200,450,650,850,1050][o.usaha.pmc]);o.usaha.pmcKaryawan=clamp(o.usaha.pmcKaryawan,0,3);
  for(const k of['pmcSaung','pmcKopi','pmcToilet','pmcParkir'] as const)o.usaha[k]=clamp(o.usaha[k],0,1);
  o.p5.v=o.p5.v.filter(v=>v&&['sepeda','motor','matic','mobil'].includes(v.k)&&Number.isFinite(v.x)&&Number.isFinite(v.y));
  for(const v of o.p5.v)v.fuel=Number.isFinite(v.fuel)?Math.max(0,v.fuel):0;
  if(!o.p5.v[o.p5.ride])o.p5.ride=-1;
  // record angka & array dari berkas korup/impor: buang yang bukan angka hingga agar tidak NaN/crash
  const rec=(r:any,zero=false)=>{const out:Record<string,number>={};if(r&&typeof r==='object'&&!Array.isArray(r))for(const k in r)if(Number.isFinite(r[k])&&(zero?r[k]>=0:r[k]>0))out[k]=r[k];return out};
  // inv jangan diisi bawaan clean(): barang yang dibuang/habis tidak boleh bangkit lagi saat dimuat
  o.inv=rec(s.inv&&typeof s.inv==='object'?s.inv:o.inv);o.rel=rec(o.rel);o.talked=rec(o.talked);o.dur=rec(o.dur);o.stock=rec(o.stock);o.koleksi=rec(o.koleksi);o.node=rec(o.node);o.punya=rec(o.punya);
  o.p5.shop=rec(o.p5.shop);o.usaha.online=rec(o.usaha.online);
  for(const r of[o.inv,o.p5.shop,o.usaha.online])for(const k in r)if(!items[k])delete r[k];o.p4.worked=rec(o.p4.worked);o.p4.gift=rec(o.p4.gift);o.p4.got=rec(o.p4.got);
  o.u2.play=rec(o.u2.play);o.u2.biz=rec(o.u2.biz,true);o.u2.bday=rec(o.u2.bday);
  for(const k in o.rel)o.rel[k]=Math.min(100,o.rel[k]);
  const strs=(a:any)=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];
  o.log=strs(o.log).slice(0,12);o.p4.side=strs(o.p4.side);o.p4.ach=strs(o.p4.ach);o.p5.b=strs(o.p5.b);o.p5.up=strs(o.p5.up);
  o.usaha.menu=strs(o.usaha.menu).filter(k=>items[k]).slice(0,6);
  o.usaha.paket=(Array.isArray(o.usaha.paket)?o.usaha.paket:[]).filter((x:any)=>x&&typeof x.k==='string'&&items[x.k]&&Number.isFinite(x.bayar)&&x.bayar>0);
  o.misi={};if(s.misi&&typeof s.misi==='object')for(const k in s.misi){const m=(s.misi as any)[k];if(m&&Number.isFinite(m.d)&&(m.st===1||m.st===2)&&Number.isFinite(m.v))o.misi[k]={d:m.d,st:m.st,v:m.v,...(m.sent?{sent:1}:{})}}
  if(o.p4.job){o.p4.job.step=clamp(o.p4.job.step,0,9);if(!Number.isFinite(o.p4.job.end))o.p4.job=null}
  o.plots=o.plots.filter((p:any)=>p&&typeof p==='object');
  for(const p of o.plots){if(!['padi','cabai','tomat','jagung','singkong'].includes(p.c))p.c='';p.t=p.t?1:0;p.g=Math.max(0,Number.isFinite(p.g)?p.g:0);p.w=Math.max(0,Number.isFinite(p.w)?p.w:0);p.p=p.p?1:0}
  o.p4.animals=o.p4.animals.filter(a=>a&&['ayam','bebek','kambing','sapi'].includes(a.k));
  for(const a of o.p4.animals){a.fed=Number.isFinite(a.fed)?a.fed:0;a.happy=Math.max(0,Math.min(100,Number.isFinite(a.happy)?a.happy:70));a.health=Math.max(0,Math.min(100,Number.isFinite(a.health)?a.health:100));a.ready=a.ready?1:0}
  if(!['lele','nila','mujair','gurame','koi_hias','cupang_hias','louhan_hias',''].includes(o.usaha.ikanJenis)){o.usaha.ikanJenis='';o.usaha.ikanJumlah=0}
  o.money=Math.max(0,o.money);o.bank=Math.max(0,o.bank);o.day=clamp(o.day,1,9999);
  o.usaha.kota=clamp(o.usaha.kota,0,1);o.usaha.kantorShift=clamp(o.usaha.kantorShift,0,9999);
  o.usaha.homestay=clamp(o.usaha.homestay,0,5);o.usaha.desaModal=Math.max(0,o.usaha.desaModal);o.usaha.desaPendapatan=Math.max(0,o.usaha.desaPendapatan);
  o.usaha.apart=clamp(o.usaha.apart,0,1);o.usaha.kosKota=clamp(o.usaha.kosKota,0,1);o.usaha.tokoKota=clamp(o.usaha.tokoKota,0,5);o.usaha.ruko=clamp(o.usaha.ruko,0,5);o.usaha.kuliah=clamp(o.usaha.kuliah,0,8);o.usaha.pinjam=Math.max(0,o.usaha.pinjam);o.usaha.kotaModal=Math.max(0,o.usaha.kotaModal);o.usaha.kotaBisnis=Math.max(0,o.usaha.kotaBisnis);
  o.name=o.name.replace(/[<>&]/g,'').trim().slice(0,16)||'Budi';if(o.usaha.kota){o.x=Math.max(4230,Math.min(7770,o.x));o.y=Math.max(430,Math.min(2070,o.y))}else{o.x=Math.max(16,Math.min(3784,o.x));o.y=Math.max(30,Math.min(7492,o.y))}
  o.hair=clamp(o.hair,0,3);o.quest=clamp(o.quest,0,2);o.padi=clamp(o.padi,0,99);o.can=clamp(o.can,0,10);
  for(const k of['xp','farmXp','fishXp','spent','earned','misiSelesai','stockDay','teh','nasi','payungPakai'] as const)o[k]=Math.max(0,o[k]);
  o.usaha.warungLvl=clamp(o.usaha.warungLvl,0,5);o.usaha.cabangKota=clamp(o.usaha.cabangKota,0,5);o.usaha.waralaba=clamp(o.usaha.waralaba,0,5);
  if(!['','rujak','teh','kolak','kopi'].includes(o.usaha.menuMusim))o.usaha.menuMusim='';
  o.usaha.kosLaundry=clamp(o.usaha.kosLaundry,0,1);o.usaha.kosKantin=clamp(o.usaha.kosKantin,0,1);
  for(const k of['las','salon','laundry'] as const)o.usaha[k]=clamp(o.usaha[k],0,5);
  for(const k of['lasKar','salonKar','laundryKar'] as const)o.usaha[k]=clamp(o.usaha[k],0,3);
  for(const k of['kosKar','kolamKar','pabrikKar','homestayKar'] as const)o.usaha[k]=clamp(o.usaha[k],0,4);
  o.usaha.kotaKar=clamp(o.usaha.kotaKar,0,6);o.usaha.asisten=clamp(o.usaha.asisten,0,1);o.usaha.asistenAuto=clamp(o.usaha.asistenAuto,0,1);
  o.usaha.stokAuto=clamp(o.usaha.stokAuto,0,1);o.usaha.stokTarget=[10,20,30,50].includes(o.usaha.stokTarget)?o.usaha.stokTarget:20;
  o.usaha.langganan=clamp(o.usaha.langganan,0,50);o.usaha.langgananPoin=Math.max(0,o.usaha.langgananPoin);
  o.usaha.perabot=rec(o.usaha.perabot);o.usaha.servisHari=rec(o.usaha.servisHari,true);
  o.usaha.tamuNama=typeof o.usaha.tamuNama==='string'?o.usaha.tamuNama.slice(0,40):'';
  o.usaha.tamuSampai=Math.max(0,o.usaha.tamuSampai);o.usaha.tamuBayar=Math.max(0,o.usaha.tamuBayar);o.usaha.rumahKar=clamp(o.usaha.rumahKar,0,5);
  o.usaha.karHari=Math.max(0,o.usaha.karHari);o.usaha.karGajiTotal=Math.max(0,o.usaha.karGajiTotal);
  o.usaha.karLaporan=typeof o.usaha.karLaporan==='string'?o.usaha.karLaporan.slice(0,600):'';
  {const tk:Record<string,string[]>={},valid=['layani','beli','bersih','pakan','antar','rawat','jaga','produksi','promosi','catat'];
   if(o.usaha.tugasKar&&typeof o.usaha.tugasKar==='object')for(const k in o.usaha.tugasKar){const a=o.usaha.tugasKar[k];if(Array.isArray(a))tk[k]=[...new Set(a.filter((x:any)=>valid.includes(x)))]}
   o.usaha.tugasKar=tk}
  for(const k of['waralabaPendapatan','waralabaModal','lasPendapatan','lasModal','lasGaji','salonPendapatan','salonModal','salonGaji','laundryPendapatan','laundryModal','laundryGaji'] as const)o.usaha[k]=Math.max(0,o.usaha[k]);
  o.usaha.desaBaruHari=clamp(o.usaha.desaBaruHari,0,9999);o.usaha.rukoDesa=clamp(o.usaha.rukoDesa,0,5);o.usaha.rukoDesaPenyewa=clamp(o.usaha.rukoDesaPenyewa,0,[0,2,4,6,8,10][o.usaha.rukoDesa]);o.usaha.rukoDesaFasilitas=clamp(o.usaha.rukoDesaFasilitas,0,5);o.usaha.sumurBor=clamp(o.usaha.sumurBor,0,5);o.usaha.listrik=clamp(o.usaha.listrik,0,5);
  for(const k of['rukoDesaPendapatan','rukoDesaModal','rukoDesaHari','sumurBorModal','sumurBorPendapatan','listrikModal','listrikHari','listrikTagihan'] as const)o.usaha[k]=Math.max(0,o.usaha[k]);
  for(const k of['u5owner','u5lvl','u5stok','u5pend','u5modal','u5jual','tokoStok','u5demand','u5restock','tokoRumah'] as const)o.usaha[k]=rec(o.usaha[k],true);
  for(const k in o.usaha.u5owner)o.usaha.u5owner[k]=clamp(o.usaha.u5owner[k],0,2);
  for(const k in o.usaha.u5lvl)o.usaha.u5lvl[k]=clamp(o.usaha.u5lvl[k],0,5);
  for(const k in o.usaha.u5stok)o.usaha.u5stok[k]=clamp(o.usaha.u5stok[k],0,99);
  for(const k in o.usaha.tokoStok)o.usaha.tokoStok[k]=clamp(o.usaha.tokoStok[k],0,999);
  o.usaha.u5hari=Math.max(0,o.usaha.u5hari);o.usaha.toko=clamp(o.usaha.toko,0,5);o.usaha.tokoKar=clamp(o.usaha.tokoKar,0,1);
  for(const k of['tokoPend','tokoModal','tokoGaji','tokoHari','tokoJual','u5demandDay','tokoRefillDay'] as const)o.usaha[k]=Math.max(0,o.usaha[k]);
  for(const k in o.usaha.u5demand)o.usaha.u5demand[k]=clamp(o.usaha.u5demand[k],0,99);
  for(const k in o.usaha.u5restock)o.usaha.u5restock[k]=clamp(o.usaha.u5restock[k],0,9999);
  for(const k in o.usaha.tokoRumah)o.usaha.tokoRumah[k]=clamp(o.usaha.tokoRumah[k],0,9999);
  o.usaha.pekerja=rec(o.usaha.pekerja);for(const k in o.usaha.pekerja)o.usaha.pekerja[k]=clamp(o.usaha.pekerja[k],0,1);
  o.usaha.pekerjaTugas=rec(o.usaha.pekerjaTugas,true);
  {const pn:Record<string,string>={};if(o.usaha.pekerjaNama&&typeof o.usaha.pekerjaNama==='object')for(const k in o.usaha.pekerjaNama)if(typeof o.usaha.pekerjaNama[k]==='string')pn[k]=o.usaha.pekerjaNama[k].slice(0,40);o.usaha.pekerjaNama=pn}
  o.usaha.pekerjaHari=Math.max(0,o.usaha.pekerjaHari);o.usaha.pekerjaGajiTotal=Math.max(0,o.usaha.pekerjaGajiTotal);
  o.usaha.ktp=clamp(o.usaha.ktp,0,3);o.usaha.kk=clamp(o.usaha.kk,0,3);o.usaha.kkAnak=clamp(o.usaha.kkAnak,0,9);
  o.usaha.npcLahir=clamp(o.usaha.npcLahir,0,20);o.usaha.npcNikah=clamp(o.usaha.npcNikah,0,20);o.usaha.wargaHari=Math.max(0,o.usaha.wargaHari);
  o.usaha.tur=clamp(o.usaha.tur,0,10);o.usaha.turMulai=clamp(o.usaha.turMulai,0,1);
  o.usaha.harga=[90,100,120,150].includes(o.usaha.harga)?o.usaha.harga:100;
  o.usaha.rating=Math.max(0,Math.min(5,o.usaha.rating));
  o.usaha.ikanJumlah=clamp(o.usaha.ikanJumlah,0,[0,30,60,90,125,160][o.usaha.kolam]);o.usaha.ikanTumbuh=Math.max(0,Math.min(100,o.usaha.ikanTumbuh));
  if(!o.usaha.ikanJumlah)o.usaha.ikanJenis='';if(!o.usaha.ikanJenis)o.usaha.ikanJumlah=0;
  o.usaha.produksi=clamp(o.usaha.produksi,0,99);o.usaha.lombaSkor=Math.max(0,o.usaha.lombaSkor);o.usaha.lombaBest=Math.max(0,o.usaha.lombaBest);
  o.usaha.pmcTamuHari=clamp(o.usaha.pmcTamuHari,0,999);
  if(!['','kucing','anjing'].includes(o.hidup.pet))o.hidup.pet='';
  o.p4.main=clamp(o.p4.main,0,4);o.p4.done=Math.max(0,o.p4.done);o.p4.harvest=Math.max(0,o.p4.harvest);o.p4.rare=Math.max(0,o.p4.rare);
  o.u2.story=clamp(o.u2.story,0,10);o.u2.fest=Math.max(0,o.u2.fest);
  o.minutes=((o.minutes%1440)+1440)%1440;
  for(const k of['hp','stamina','food','water'] as const)o[k]=Math.max(0,Math.min(100,o[k]));
  return o;
};
export const loadSave=():Save|null=>{
  const main=parseSave(read('kl.save'));if(main){write('kl.bak',main);return main}
  return parseSave(read('kl.bak'));
};
export const storeSave=(s:Save)=>write('kl.save',s);
export const loadSettings=():Settings=>{const d:Settings={particles:true,sound:true,zoom:1,vm:.7,va:.8,vs:.9,vu:.7,eco:((navigator as any).deviceMemory??8)<=3||(navigator.hardwareConcurrency??8)<=4,fps:false};
  const r=read<Settings>('kl.set');if(!r||typeof r!=='object')return d;const o={...d,...r};
  for(const k of['particles','sound','eco','fps'] as const)if(typeof o[k]!=='boolean')o[k]=d[k];
  o.zoom=Number.isFinite(o.zoom)?Math.max(.6,Math.min(1.6,o.zoom)):1;
  for(const k of['vm','va','vs','vu'] as const)o[k]=Number.isFinite(o[k])?Math.max(0,Math.min(1,o[k])):d[k];
  if(o.mini!==undefined)o.mini=[0,1,2,3].includes(o.mini)?o.mini:1;
  if(o.quality!==undefined)o.quality=[0,1,2].includes(o.quality)?o.quality:2;
  if(o.gl!==undefined&&typeof o.gl!=='boolean')o.gl=false;
  return o};
export const storeSettings=(s:Settings)=>write('kl.set',s);
export const newSave=(name:string,shirt:string,pants:string):Save=>({name,shirt,pants,x:520,y:760,joran:'',payungPakai:1,money:50000,stamina:100,minutes:6*60,hp:100,food:80,water:80,padi:0,quest:0,teh:0,nasi:0,day:1,rel:{},talked:{},inv:{cangkul:1,penyiram:1,cacing:3,b_padi:3},dur:{cangkul:100,pancing:100},bank:0,log:[],spent:0,earned:0,stock:{},stockDay:0,plots:[],xp:0,farmXp:0,fishXp:0,can:5,tut:0,p4:newP4(),p5:newP5(),u2:newU2(),guide:0,hair:0,punya:{},misiSelesai:0,misi:{},koleksi:{},node:{},buff:{k:'',end:0},hidup:newHidup(),p9:newP9(),usaha:newUsaha()});
// Ekspor/impor data lokal: satu berkas JSON berisi simpanan + pengaturan.
export interface ExportData{app:'kampung-life';version:string;exportedAt:string;save:Save|null;settings:Settings}
export const exportData=():ExportData=>({app:'kampung-life',version:__VERSI__,exportedAt:new Date().toISOString(),save:loadSave(),settings:loadSettings()});
export const importData=(raw:unknown):{ok:true;name:string;day:number}|{ok:false;error:string}=>{
  const d=raw as Partial<ExportData>|null;
  if(!d||typeof d!=='object')return{ok:false,error:'Berkas bukan JSON yang valid.'};
  // terima berkas ekspor resmi, atau simpanan mentah lama
  const save=parseSave(d.app==='kampung-life'?d.save:d);
  if(!save)return{ok:false,error:'Isi berkas bukan data KAMPUNG LIFE yang valid.'};
  write('kl.save',save);write('kl.bak',save);
  if(d.app==='kampung-life'&&d.settings&&typeof d.settings==='object')storeSettings({...loadSettings(),...d.settings});
  return{ok:true,name:save.name,day:save.day};
};
