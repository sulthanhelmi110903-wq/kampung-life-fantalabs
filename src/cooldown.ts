import type {Save} from './save';
// Cooldown/regenerasi aksi: waktu siap lagi (menit absolut hari*1440+menit)
// disimpan di s.node dengan kunci 'cd_<id>' — record yang sama dengan node
// sumber daya p3, jadi save lama tetap terbaca tanpa migrasi format.
export const sekarang=(s:Save)=>s.day*1440+s.minutes;
export const sisaCd=(s:Save,id:string)=>Math.max(0,(s.node['cd_'+id]??0)-sekarang(s));
export const formatSisa=(menit:number)=>{
  if(menit>=1440)return `${Math.ceil(menit/1440)} hari`;
  if(menit>=60)return `${Math.floor(menit/60)} jam${menit%60?` ${menit%60} menit`:''}`;
  return `${menit} menit`;
};
/** true bila siap; bila belum, beri tahu sisa waktu lewat say. */
export const siapCd=(s:Save,id:string,say:(t:string)=>void,pesan:string)=>{
  const sisa=sisaCd(s,id);
  if(sisa>0){say(`${pesan} Siap lagi ${formatSisa(sisa)} lagi.`);return false}
  return true;
};
/** Mulai cooldown dari waktu sekarang (panggil sebelum advance waktu aksi). */
export const mulaiCd=(s:Save,id:string,menit:number)=>{s.node['cd_'+id]=sekarang(s)+menit};
/** Label tambahan untuk tombol/panel, kosong bila siap. */
export const labelCd=(s:Save,id:string)=>{
  const sisa=sisaCd(s,id);
  return sisa>0?` (cooldown ${formatSisa(sisa)})`:'';
};
