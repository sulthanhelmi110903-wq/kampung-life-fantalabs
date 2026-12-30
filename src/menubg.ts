/** Desa bergerak di belakang menu: awan, dua lapis bukit, rumah, pohon; ikut geser mengikuti sentuhan. */
export function menuBg(){
  document.getElementById('desabg')?.remove();
  const d=document.createElement('div');d.id='desabg';
  const many=(n:number,c:string,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>`<i class="${c}" style="${f(i)}"></i>`).join('');
  d.innerHTML=[
    [4,'<i class="sun"></i>'+many(5,'cld',i=>`top:${6+i*7%24}%;animation-delay:-${i*11}s`)],
    [10,many(5,'hill far',i=>`left:${i*26-12}%`)],
    [18,many(4,'hill near',i=>`left:${i*34-16}%`)],
    [28,many(5,'home',i=>`left:${i*22+3}%;bottom:${10+i%2*6}%`)+many(9,'tree',i=>`left:${i*12-2}%;animation-delay:-${i*.4}s`)],
  ].map(([k,h])=>`<div data-k="${k}">${h}</div>`).join('');
  document.getElementById('ui')!.before(d);
  const move=(e:PointerEvent)=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;for(const l of Array.from(d.children) as HTMLElement[]){const k=Number(l.dataset.k);l.style.transform=`translate(${-x*k}px,${-y*k/2}px)`}};
  addEventListener('pointermove',move);
  return()=>{removeEventListener('pointermove',move);d.remove()};
}
