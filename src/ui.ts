export const faces:Record<string,string>={};
export function dialog(who:string,text:string,choices:[string,()=>void][]){
  close();const d=document.createElement('div');d.className='panel';d.id='dlg';
  d.innerHTML=`${faces[who]?`<img class="portrait" alt="" src="${faces[who]}">`:''}<h3>${who}</h3><p>${text}</p>`;
  for(const[label,fn]of choices){const b=document.createElement('button');b.className='btn';b.textContent=label;b.onclick=()=>{close();fn()};d.append(b)}
  document.getElementById('ui')!.append(d);
}
export const close=()=>document.getElementById('dlg')?.remove();
export const isOpen=()=>!!document.getElementById('dlg');
export const bar=(n:string,v:number,col:string)=>`<div class="row"><span>${n}</span><div class="bar"><i style="width:${Math.round(v)}%;background:${col}"></i></div></div>`;
