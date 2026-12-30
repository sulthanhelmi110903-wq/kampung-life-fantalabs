/** Rumah dan gedung: satu sumber untuk gambar dunia, pintu pemain, dan tujuan NPC. */
export type RoomId='rumah'|'warung'|'balai'|'sekolah'|'bengkel'|'toko'|`warga${number}`;
export interface Door{room:RoomId;name:string;x:number;y:number}
export const npcHouses:[number,number,string,string][]=[[820,340,'#f0ddb0','#b83a24'],[280,720,'#f2e2bd','#d86a2c'],[970,720,'#b98250','#c4432c'],[170,3200,'#e8d9b0','#a8472f'],[450,3200,'#cfe0d4','#2f6a7a'],[1080,3200,'#f0d0a8','#8d4a2e'],[1360,3200,'#e9e1c8','#3f7a3a'],[2320,3200,'#e8b4a0','#7d3040']];
const at=(room:RoomId,name:string,x:number,y:number):Door=>({room,name,x,y:y+18});
export const doors:Door[]=[at('rumah','Rumahmu',240,340),at('warung','Warung Bu Sri',1300,380),at('balai','Balai Desa',900,2180),at('sekolah','SD Sukamaju',300,2770),at('bengkel','Bengkel',1280,2180),at('toko','Toko Tani',1665,380),
  ...npcHouses.map(([x,y],i)=>at(`warga${i}`,'Rumah warga',x,y))];
export const doorOf=(room:RoomId)=>doors.find(d=>d.room===room)!;
