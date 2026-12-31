// Toko pakaian: baju, celana, gaya rambut. Beli sekali, ganti gratis.
import type Phaser from 'phaser';
import type {Save} from './save';
import {storeSave} from './save';
import {sheet} from './p3';
import {hero} from './art';
export const BAJU:[string,string][]=[['#f4f1e8','Putih'],['#b8433a','Merah bata'],['#2f6f8f','Biru laut'],['#d9a13b','Kunyit'],['#4f7d46','Hijau daun'],['#7b4f9e','Ungu'],['#d8703a','Jingga'],['#2b2b2b','Hitam']];
export const CELANA:[string,string][]=[['#2d3a55','Biru tua'],['#4a3527','Cokelat'],['#2b2b2b','Hitam'],['#6a7a3f','Zaitun'],['#9a3f60','Marun']];
export const RAMBUT=['Biasa','Jambul','Panjang','Kuncir'];
type K='shirt'|'pants'|'hair';
export function toko(sc:Phaser.Scene,s:Save,tab:K='shirt',note=''){
  const list:[string,string][]=tab==='shirt'?BAJU:tab==='pants'?CELANA:RAMBUT.map((n,i)=>[String(i),n]);
  const harga=tab==='hair'?10000:15000,now=String(s[tab]);
  const foto=(v:string)=>{const c=document.createElement('canvas');c.width=96;c.height=126;
    hero(c.getContext('2d')!,0,0,tab==='shirt'?v:s.shirt,tab==='pants'?v:s.pants,'',tab==='hair'?+v:s.hair);return c.toDataURL()};
  const cells=list.map(([v,n])=>{const punya=v===now||!!s.punya[tab+v]||(tab==='hair'&&v==='0');
    return{img:foto(v),label:`${n}<br>${v===now?'Dipakai':punya?'Pakai':'Rp'+harga.toLocaleString('id-ID')}`,off:v===now||(!punya&&s.money<harga),fn:()=>{
      if(!punya){if(s.money<harga)return;s.money-=harga;s.spent+=harga}
      s.punya[tab+now]=1;s.punya[tab+v]=1;
      if(tab==='hair')s.hair=+v;else s[tab]=v;
      storeSave(s);sc.scene.restart(s);setTimeout(()=>toko(sc,s,tab,n+' dipakai.'),300);
    }}});
  sheet('Toko Pakaian',`Uang Rp${s.money.toLocaleString('id-ID')} ${note}`,cells,[['Baju',()=>toko(sc,s,'shirt')],['Celana',()=>toko(sc,s,'pants')],['Rambut',()=>toko(sc,s,'hair')]]);
}
