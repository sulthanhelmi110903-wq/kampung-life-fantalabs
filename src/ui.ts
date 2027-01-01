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
const icons:Record<string,[string,string]>={
  HP:['#ff5a4d','M8 14 2 8C-1 4 4 0 8 4c4-4 9 0 6 4z'],
  Stamina:['#ffd23f','M9 0 2 9h4l-1 7 8-10H9z'],
  Lapar:['#f0b45a','M2 7c-2-8 14-8 12 0l-1 1v7H3V8z'],
  Haus:['#6cc8f5','M6 0h4v3l2 3v10H4V6l2-3z']};
export const bar=(n:string,v:number,col:string)=>`<div class="row" title="${n}"><svg viewBox="0 0 16 16" width="15" height="15" aria-label="${n}"><path d="${icons[n][1]}" fill="${icons[n][0]}" stroke="#2a190b" stroke-width=".7"/></svg><div class="bar" role="meter" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(v)}"><i style="width:${Math.max(0,Math.min(100,Math.round(v)))}%;background:linear-gradient(180deg,${col},${col}bb)"></i><b>${Math.round(v)}/100</b></div></div>`;
