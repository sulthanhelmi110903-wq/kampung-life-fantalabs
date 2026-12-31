export interface P4{job:{id:number;step:number;end:number}|null;worked:Record<number,number>;done:number;main:number;daily:number;side:string[];ach:string[];harvest:number;rare:number;gift:Record<string,number>;got:Record<string,number>;animals:{k:string;fed:number;happy:number;health:number;ready:number}[];day:number;tut:number}
const newP4=(day=1):P4=>({job:null,worked:{},done:0,main:0,daily:0,side:[],ach:[],harvest:0,rare:0,gift:{},got:{},animals:[],day,tut:0});
export interface P5{v:{k:string;x:number;y:number;fuel:number}[];ride:number;house:number;roof:number;wall:number;up:string[];land:number;b:string[];shop:Record<string,number>;open:number;last:number;income:number;sold:number;rep:number;cook:number;tut:number}
const newP5=():P5=>({v:[],ride:-1,house:0,roof:0,wall:0,up:[],land:0,b:[],shop:{},open:0,last:0,income:0,sold:0,rep:0,cook:0,tut:0});
import {newHidup} from './hidupstate';
import {newU2,U2} from './u2state';
import {newP9,P9} from './p9state';
import {newUsaha,Usaha} from './usahastate';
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
  o.p5.land=clamp(o.p5.land,0,4);o.p5.house=clamp(o.p5.house,0,3);o.p5.roof=clamp(o.p5.roof,0,3);o.p5.wall=clamp(o.p5.wall,0,3);
  o.usaha.cabang=clamp(o.usaha.cabang,0,3);o.usaha.tower=clamp(o.usaha.tower,0,3);o.usaha.kos=clamp(o.usaha.kos,0,3);
  o.usaha.kolam=clamp(o.usaha.kolam,0,2);o.usaha.pabrik=clamp(o.usaha.pabrik,0,2);o.usaha.karyawan=clamp(o.usaha.karyawan,0,8);
  o.usaha.penghuni=clamp(o.usaha.penghuni,0,[0,4,8,12][o.usaha.kos]);
  o.usaha.kosAc=clamp(o.usaha.kosAc,0,1);o.usaha.kosWifi=clamp(o.usaha.kosWifi,0,1);o.usaha.aerator=clamp(o.usaha.aerator,0,1);o.usaha.merek=clamp(o.usaha.merek,0,1);o.usaha.trofi=clamp(o.usaha.trofi,0,999);
  o.usaha.pmc=clamp(o.usaha.pmc,0,2);o.usaha.pmcStok=clamp(o.usaha.pmcStok,0,[0,200,450][o.usaha.pmc]);o.usaha.pmcKaryawan=clamp(o.usaha.pmcKaryawan,0,3);
  for(const k of['pmcSaung','pmcKopi','pmcToilet','pmcParkir'] as const)o.usaha[k]=clamp(o.usaha[k],0,1);
  o.p5.v=o.p5.v.filter(v=>v&&['sepeda','motor','matic','mobil'].includes(v.k)&&Number.isFinite(v.x)&&Number.isFinite(v.y));
  if(!o.p5.v[o.p5.ride])o.p5.ride=-1;
  for(const p of o.plots){if(!['padi','cabai','tomat','jagung','singkong'].includes(p.c))p.c='';p.t=p.t?1:0;p.g=Math.max(0,p.g||0);p.w=Math.max(0,p.w||0)}
  o.p4.animals=o.p4.animals.filter(a=>a&&['ayam','bebek','kambing','sapi'].includes(a.k));
  if(!['lele','nila','mujair','gurame','koi_hias','cupang_hias','louhan_hias',''].includes(o.usaha.ikanJenis)){o.usaha.ikanJenis='';o.usaha.ikanJumlah=0}
  o.money=Math.max(0,o.money);o.bank=Math.max(0,o.bank);o.day=Math.max(1,Math.floor(o.day)||1);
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
