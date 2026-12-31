import {ikanBaru,semuaIkan,umpanBaru,joranBaru} from './pancing';
export interface Item{n:string;buy?:number;sell?:number;food?:number;water?:number;buff?:'kuat'|'hoki';i:[keyof typeof shapes,string]}
const shapes={umbrella:'M3 12a9 9 0 0 1 18 0zM12 12v7c0 2-3 2-3 0',cup:'M6 6h12l-2 15H8zM13 6l3-4',bowl:'M3 11h18c0 6-4 9-9 9s-9-3-9-9zM6 11c1-6 11-6 12 0',bag:'M7 8 9 4h6l-2 4c5 3 7 12 1 13H10c-6-1-4-10 1-13z',
 leaf:'M4 20C3 8 11 3 21 3c0 11-6 18-17 17z',hoe:'M5 22 16 4M10 3h11l-2 7-5-2z',shovel:'M5 3h6M8 3l6 11M11 14l7-3 2 6c-3 5-8 4-9-3z',can:'M5 10h11v10H5zM16 13l6-5M7 10c0-7 7-7 7 0',
 rod:'M3 22 18 3l3 3v8c0 4-5 4-5 0',basket:'M3 10h18l-3 11H6zM7 10c0-9 10-9 10 0',fish:'M3 12c5-9 13-7 15 0-2 7-10 9-15 0zM17 12l5-6v12z',worm:'M3 17c4-9 6 4 10-4s6-3 8-7'};
const it=(n:string,i:Item['i'],o:Partial<Item>={}):Item=>({n,i,...o});
export const items:Record<string,Item>={
 teh:it('Es teh',['cup','#d9883a'],{buy:3000,water:40}),kopi:it('Kopi',['cup','#6a4020'],{buy:4000,water:20,food:5}),nasi:it('Nasi bungkus',['bowl','#f4f1e0'],{buy:8000,food:40}),gorengan:it('Gorengan',['bowl','#d9a13b'],{buy:2000,food:15}),
 ikanbakar:it('Ikan bakar',['fish','#a8602a'],{food:60,sell:14000}),
 b_padi:it('Benih padi',['bag','#d8c25a'],{buy:3000}),b_cabai:it('Benih cabai',['bag','#d2453a'],{buy:4000}),b_tomat:it('Benih tomat',['bag','#e8693a'],{buy:3500}),b_jagung:it('Benih jagung',['bag','#e8c53a'],{buy:4000}),b_singkong:it('Stek singkong',['bag','#a8805a'],{buy:2500}),
 padi:it('Padi',['leaf','#e0c040'],{sell:4000,}),cabai:it('Cabai',['leaf','#d2453a'],{sell:5000}),tomat:it('Tomat',['leaf','#e8693a'],{sell:4500}),jagung:it('Jagung',['leaf','#f0cc3a'],{sell:5500}),singkong:it('Singkong',['leaf','#a8805a'],{sell:4000,food:10}),
 telur:it('Telur',['bowl','#f1ddb0'],{sell:3000,food:12}),susu:it('Susu segar',['cup','#f7f5ee'],{sell:15000,water:25,food:10}),
 pupuk:it('Pupuk',['bag','#6f9a4a'],{buy:5000}),pakan:it('Pakan ternak',['bag','#b08a5a'],{buy:6000}),
  batu:it('Batu',['bag','#8d8f94'],{sell:2000}),besi:it('Bijih besi',['bag','#6b5a52'],{sell:6000}),emas:it('Bijih emas',['bag','#f0c430'],{sell:25000}),
 pisang:it('Pisang',['leaf','#f2d23a'],{sell:3000,food:10}),mangga:it('Mangga',['leaf','#e8a02a'],{sell:4000,food:10,water:5}),
 nasgor:it('Nasi goreng',['bowl','#c8782a'],{sell:22000,food:60,buff:'kuat'}),pepes:it('Pepes ikan',['fish','#6f8a3a'],{sell:26000,food:50,buff:'hoki'}),
 kolak:it('Kolak pisang',['bowl','#b07a3a'],{sell:16000,food:35,water:25,buff:'kuat'}),rujak:it('Rujak mangga',['bowl','#d2603a'],{sell:18000,food:25,water:35,buff:'hoki'}),
 lumut:it('Umpan lumut',['worm','#5a9a4a'],{buy:6000}),arwana:it('Arwana langka',['fish','#d8483a'],{sell:90000}),
 cacing:it('Umpan cacing',['worm','#c96a5a'],{buy:1000}),pelet:it('Umpan pelet',['worm','#b08a4a'],{buy:2000}),udang:it('Umpan udang',['worm','#f08a70'],{buy:4000}),
 lele:it('Lele',['fish','#55606a'],{sell:7000}),nila:it('Nila',['fish','#8aa0a8'],{sell:8000}),mujair:it('Mujair',['fish','#7a8a5a'],{sell:6000}),gabus:it('Gabus',['fish','#6a5a3a'],{sell:12000}),sidat:it('Sidat langka',['fish','#3a6a8a'],{sell:40000}),gurame:it('Gurame emas',['fish','#f0b830'],{sell:45000}),
 cangkul:it('Cangkul',['hoe','#c8ccd0'],{buy:35000}),sekop:it('Sekop',['shovel','#c8ccd0'],{buy:30000}),penyiram:it('Penyiram',['can','#5aa7d0'],{buy:25000}),pancing:it('Pancing',['rod','#e0b06a'],{buy:30000}),keranjang:it('Keranjang',['basket','#c99a55'],{buy:20000}),karung:it('Karung',['bag','#e0cfa0'],{buy:15000})};
items.payung=it('Payung',['umbrella','#c62f2f'],{buy:15000});
items.kedelai=it('Kedelai',['bag','#e8d9a8'],{buy:6000,sell:4000});
items.tahu=it('Tahu',['bowl','#f6efdc'],{sell:8000,food:20});
items.tempe=it('Tempe',['leaf','#d9c9a0'],{sell:9000,food:25});
items.keripiktahu=it('Keripik tahu',['bowl','#e8b84a'],{sell:18000,food:25});
items.susukedelai=it('Susu kedelai',['cup','#f4ead0'],{sell:12000,water:30,food:10});
items.keju=it('Keju desa',['bowl','#f0c94a'],{sell:45000,food:40});
items.telurasin=it('Telur asin',['bowl','#c8a878'],{sell:9000,food:20});
items.koi_hias=it('Koi hias',['fish','#e86a3a'],{sell:120000});
items.cupang_hias=it('Cupang hias',['fish','#7a4ac0'],{sell:60000});
items.louhan_hias=it('Louhan hias',['fish','#d84a7a'],{sell:150000});
for(const u of umpanBaru)items[u.k]=it(u.n!,['worm',u.warna],{buy:u.buy});
for(const j of joranBaru)items[j.k]=it(j.n,['rod',j.warna],{buy:j.buy});
for(const i of ikanBaru)items[i.k]=it(i.n,['fish',['#8a9aa0','#5a9a6a','#4a7ac0','#d8a030'][i.tier]],{sell:i.sell});
export const fish=semuaIkan.map(i=>i.k);
export const icon=(k:string)=>{const[s,c]=items[k].i;return `<svg viewBox="0 0 24 24" width="30" height="30"><path d="${shapes[s]}" fill="${['hoe','shovel','rod','worm'].includes(s)?'none':c}" stroke="${['hoe','shovel','rod','worm'].includes(s)?c:'#2a190b'}" stroke-width="${['hoe','shovel','rod','worm'].includes(s)?2.6:1.3}" stroke-linejoin="round" stroke-linecap="round"/></svg>`};

// Barang langka kota: dibeli di mal kota, dijual lagi mahal di Pasar Desa.
items.cokelat=it('Cokelat impor',['bowl','#6a3a22'],{buy:45000,sell:70000,food:20});
items.parfum=it('Parfum kota',['cup','#c98ac0'],{buy:120000,sell:180000});
items.jamtangan=it('Jam tangan kota',['bowl','#3a4a5a'],{buy:250000,sell:380000});
items.sepatukota=it('Sepatu kota',['bag','#d84a3a'],{buy:180000,sell:270000});
items.kopikota=it('Kopi kota premium',['cup','#4a2c18'],{buy:60000,sell:95000,water:20,buff:'kuat'});
items.mainankota=it('Mainan kota',['bag','#5aa7d0'],{buy:80000,sell:125000});
items.hp_kota=it('HP kota',['bag','#3a4a6a'],{buy:900000,sell:1250000});
items.laptop=it('Laptop kota',['bag','#5a5f6a'],{buy:2500000,sell:3400000});
items.jaket_kota=it('Jaket kota',['bag','#2f6a8a'],{buy:220000,sell:320000});
items.tas_kota=it('Tas kota',['bag','#a85a3a'],{buy:300000,sell:430000});
items.sneakers=it('Sneakers kota',['bag','#e8e4da'],{buy:450000,sell:650000});
items.kamera=it('Kamera kota',['bag','#2b2b33'],{buy:1200000,sell:1650000});
items.snack=it('Snack minimarket',['bowl','#e8a03a'],{buy:12000,food:25});
items.soda=it('Soda dingin',['cup','#3a8ac0'],{buy:10000,water:45});
items.daunteh=it('Daun teh segar',['leaf','#3a9a5a'],{sell:9000,water:10});
items.permata=it('Permata langka',['bag','#7ac0e8'],{sell:150000});
items.kerang=it('Kerang pantai',['bowl','#f0d8c8'],{sell:6000});
items.ikanlaut=it('Ikan laut',['fish','#2a8ac0'],{sell:22000,food:35});
items.madu=it('Madu hutan',['cup','#e8a02a'],{sell:35000,food:20,water:10,buff:'kuat'});
items.jamu=it('Jamu sehat',['cup','#7a5a2a'],{buy:8000,food:15,water:25,buff:'kuat'});
items.vitamin=it('Vitamin RS',['cup','#7ac05a'],{buy:35000,food:10,buff:'kuat'});
