export interface Save { name:string; shirt:string; pants:string; x:number; y:number; money:number; stamina:number; minutes:number; hp:number; food:number; water:number; padi:number; quest:number; teh:number; nasi:number; day:number; rel:Record<string,number>; talked:Record<string,number>; inv:Record<string,number>; dur:Record<string,number>; bank:number; log:string[]; spent:number; earned:number; stock:Record<string,number>; stockDay:number; plots:{t:number;c:string;g:number;w:number;p:number}[]; xp:number; farmXp:number; fishXp:number; can:number; tut:number }
export interface Settings { particles:boolean; sound:boolean; zoom:number }
const read=<T>(k:string):T|null=>{try{return JSON.parse(localStorage.getItem(k)??'null')}catch{return null}};
const write=(k:string,v:unknown)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{/* penyimpanan diblokir */}};
export const loadSave=()=>{const s=read<Save>('kl.save');return s&&{...newSave(s.name,s.shirt,s.pants),...s}};
export const storeSave=(s:Save)=>write('kl.save',s);
export const loadSettings=():Settings=>({particles:true,sound:true,zoom:1,...read<Settings>('kl.set')});
export const storeSettings=(s:Settings)=>write('kl.set',s);
export const newSave=(name:string,shirt:string,pants:string):Save=>({name,shirt,pants,x:520,y:760,money:50000,stamina:100,minutes:6*60,hp:100,food:80,water:80,padi:0,quest:0,teh:0,nasi:0,day:1,rel:{},talked:{},inv:{cangkul:1,penyiram:1,cacing:3,b_padi:3},dur:{cangkul:100,pancing:100},bank:0,log:[],spent:0,earned:0,stock:{},stockDay:0,plots:[],xp:0,farmXp:0,fishXp:0,can:5,tut:0});
