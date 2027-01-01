import {ico} from './icons';
export const faces:Record<string,string>={};
/** Overlay memuat langsung tampil + beri browser satu frame sebelum kerja berat
 *  (masuk game / bangun sesuatu), jadi sentuhan terasa langsung merespons. */
export function muatLalu(label:string,fn:()=>void){
  document.getElementById('muat')?.remove();
  const d=document.createElement('div');d.id='muat';
  d.innerHTML=`<div class="muat-kotak"><div class="muat-putar"></div><b>${label}</b><small>Sebentar ya…</small></div>`;
  document.body.append(d);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{try{fn()}finally{
    requestAnimationFrame(()=>d.remove())}}));
}
export function dialog(who:string,text:string,choices:[string,()=>void][]){
  close();const d=document.createElement('div');d.className='panel'+(faces[who]?'':' tanpa-potret')+(who.startsWith('Pilih warga')?' pilih-warga':'')+(who==='Mabar'?' mabar-panel':'');d.id='dlg';
  d.innerHTML=`${faces[who]?`<img class="portrait" alt="" src="${faces[who]}">`:''}<h3>${who}</h3><p>${text}</p>`;
  choices.forEach(([label,fn],i)=>{const b=document.createElement('button');b.className='btn'+(choices.length===1?' utama':/^(Tutup|Kembali|Batal)$/.test(label)?' tenang':'');b.textContent=label;b.onclick=()=>{close();fn()};d.append(b)});
  document.getElementById('ui')!.append(d);
}
export const close=()=>document.getElementById('dlg')?.remove();
export const isOpen=()=>!!document.getElementById('dlg');
const icons:Record<string,string>={HP:'heart',Stamina:'bolt',Lapar:'bread',Haus:'drop'};
export const bar=(n:string,v:number,col:string)=>`<div class="row" title="${n}">${ico(icons[n],15)}<div class="bar" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}"><i style="width:${Math.max(0,Math.min(100,Math.round(v)))}%;background:linear-gradient(180deg,${col},${col}bb)"></i><b>${Math.round(v)}/100</b></div></div>`;
