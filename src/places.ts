/** Rumah dan gedung: satu sumber untuk gambar dunia, pintu pemain, dan tujuan NPC. */
export type RoomId='rumah'|'warung'|'balai'|'sekolah'|'bengkel'|'toko'|`warga${number}`;
export interface Door{room:RoomId;name:string;x:number;y:number}
// 14 rumah keluarga untuk 42 NPC desa (maks 3 orang/rumah, lihat homeOf di npc.ts).
// 3 rumah lama di permukiman utara; 10 rumah deret selatan Kampung Baru (y3600,
// jarak antar-rumah 330, celah sungai di x~1885 jadi jembatan); 1 rumah tepi
// danau di jalur timur baru (x3580). Papan nama penghuni digambar di game.ts.
export const npcHouses:[number,number,string,string][]=[
[820,340,'#f0ddb0','#b83a24'],[280,720,'#f2e2bd','#d86a2c'],[970,720,'#b98250','#c4432c'],
[250,3600,'#e8d9b0','#a8472f'],[580,3600,'#cfe0d4','#2f6a7a'],[910,3600,'#f0d0a8','#8d4a2e'],
[1240,3600,'#e9e1c8','#3f7a3a'],[1570,3600,'#e8b4a0','#7d3040'],[2280,3600,'#d8e4c8','#5a7a2e'],
[2610,3600,'#f2dcc0','#c46a2a'],[2940,3600,'#c8dce8','#2a5a8a'],[3270,3600,'#e4d0e8','#6a3a7a'],
[3600,3600,'#f0e6c8','#a83c28'],[3580,1600,'#d0e8dc','#2f7a6a']];
const at=(room:RoomId,name:string,x:number,y:number):Door=>({room,name,x,y:y+18});
export const doors:Door[]=[at('rumah','Rumahmu',240,340),at('warung','Warung Bu Sri',1300,380),at('balai','Balai Desa',900,2180),at('sekolah','SD Sukamaju',300,2770),at('bengkel','Bengkel',1280,2180),at('toko','Toko Tani',1665,380),
  ...npcHouses.map(([x,y],i)=>at(`warga${i}`,'Rumah warga',x,y))];
export const doorOf=(room:RoomId)=>doors.find(d=>d.room===room)!;
