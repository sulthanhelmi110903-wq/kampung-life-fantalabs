export const rainy=(d:number)=>Math.floor((d-1)/10)%2===1;
export const festival=(d:number)=>({10:'Festival Panen',17:'Perayaan 17 Agustus',25:'Pasar Malam'} as Record<number,string>)[d%30]??'';
export const season=(d:number)=>rainy(d)?'Hujan':'Kemarau';
