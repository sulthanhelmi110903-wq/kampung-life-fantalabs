import {items} from './items';
export const resep:Record<string,[string,number][]>={
  nasgor:[['padi',2],['telur',1],['cabai',1]],pepes:[['nila',1],['cabai',1],['tomat',1]],
  kolak:[['pisang',2],['singkong',1]],rujak:[['mangga',2],['cabai',1]]};
export const bahan=(r:string)=>resep[r].map(([k,n])=>`${items[k].n} ${n}`).join(', ');
export const bisa=(inv:Record<string,number>,r:string)=>resep[r].every(([k,n])=>(inv[k]??0)>=n);
