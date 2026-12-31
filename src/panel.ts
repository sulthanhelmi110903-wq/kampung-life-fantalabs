import {loadSettings,storeSettings} from './save';
import {volumes} from './audio';
export function settingsPanel(d:HTMLElement,done:()=>void){
  const c=loadSettings();
  const vol=([['vm','Musik'],['va','Suasana'],['vs','Efek'],['vu','UI']] as const).map(([k,n])=>`<label class="vol">${n}<input type="range" data-k="${k}" min="0" max="1" step="0.05" value="${c[k]}"></label>`).join('');
  const q=c.eco?0:c.quality??2;
  const tog:[string,string,()=>object][]=[
    ['Suara',c.sound?'Nyala':'Bisu',()=>({sound:!c.sound})],['Grafis',['Hemat','Sedang','Tinggi'][q],()=>({quality:(q+1)%3,eco:(q+1)%3===0})],
    ['Partikel',c.particles?'Nyala':'Mati',()=>({particles:!c.particles})],['Kamera',c.zoom<1?'Jauh':c.zoom>1?'Dekat':'Normal',()=>({zoom:c.zoom<1?1:c.zoom>1?.85:1.25})],
    ['Mesin gambar (muat ulang)',c.gl?'WebGL':'Canvas',()=>({gl:!c.gl})],
    ['Penghitung FPS',c.fps?'Nyala':'Mati',()=>({fps:!c.fps})]];
  d.innerHTML=`<h3>Pengaturan</h3>${vol}`;
  d.querySelectorAll('input').forEach(i=>i.oninput=()=>{storeSettings({...loadSettings(),[i.dataset.k!]:+i.value});volumes()});
  const btn=(t:string,f:()=>void)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=f;d.append(b)};
  for(const[n,v,f]of tog)btn(`${n}: ${v}`,()=>{storeSettings({...loadSettings(),...f()});volumes();settingsPanel(d,done)});
  d.insertAdjacentHTML('beforeend','<p><small>FPS layar: <b class="livefps">...</b><br>Kampung Life ${__VERSI__} · dibuat oleh FANTA (FANTALABS)</small></p>');
  const el=d.querySelector('.livefps')!;let n=0,t0=performance.now();
  const tick=(t:number)=>{if(!el.isConnected)return;n++;if(t-t0>=1000){el.textContent=String(Math.round(n*1000/(t-t0)));n=0;t0=t}requestAnimationFrame(tick)};requestAnimationFrame(tick);
  btn('Kembali',done);
}
