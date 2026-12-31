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
  if(!o.p5.v[o.p5.ride])o.p5.ride=-1;return o;
};
export const loadSave=():Save|null=>{
  const main=parseSave(read('kl.save'));if(main){write('kl.bak',main);return main}
  return parseSave(read('kl.bak'));
};
export const storeSave=(s:Save)=>write('kl.save',s);
export const loadSettings=():Settings=>({particles:true,sound:true,zoom:1,vm:.7,va:.8,vs:.9,vu:.7,eco:((navigator as any).deviceMemory??8)<=3||(navigator.hardwareConcurrency??8)<=4,fps:false,...read<Settings>('kl.set')});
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
