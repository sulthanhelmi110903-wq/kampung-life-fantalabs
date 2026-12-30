// Sengaja tanpa impor: dipakai save.ts, jadi tidak boleh ikut lingkaran modul.
export interface U2{day:number;story:number;play:Record<string,number>;love:string;wed:number;biz:Record<string,number>;report:string;fest:number;bday:Record<string,number>}
export const newU2=():U2=>({day:0,story:0,play:{},love:'',wed:0,biz:{},report:'',fest:0,bday:{}});
