import {loadSettings,storeSettings} from './save';
import {volumes} from './audio';
export function settingsPanel(d:HTMLElement,done:()=>void){
  const c=loadSettings();
  const vol=([['vm','Musik'],['va','Suasana'],['vs','Efek'],['vu','UI']] as const).map(([k,n])=>`<label class="vol">${n}<input type="range" data-k="${k}" min="0" max="1" step="0.05" value="${c[k]}"></label>`).join('');
  const tog:[string,string,()=>object][]=[
    ['Suara',c.sound?'Nyala':'Bisu',()=>({sound:!c.sound})],['Grafis',c.eco?'Hemat':'Penuh',()=>({eco:!c.eco})],
    ['Partikel',c.particles?'Nyala':'Mati',()=>({particles:!c.particles})],['Kamera',c.zoom<1?'Jauh':c.zoom>1?'Dekat':'Normal',()=>({zoom:c.zoom<1?1:c.zoom>1?.85:1.25})],
    ['Penghitung FPS',c.fps?'Nyala':'Mati',()=>({fps:!c.fps})]];
  d.innerHTML=`<h3>Pengaturan</h3>${vol}`;
  d.querySelectorAll('input').forEach(i=>i.oninput=()=>{storeSettings({...loadSettings(),[i.dataset.k!]:+i.value});volumes()});
  const btn=(t:string,f:()=>void)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=f;d.append(b)};
  for(const[n,v,f]of tog)btn(`${n}: ${v}`,()=>{storeSettings({...loadSettings(),...f()});volumes();settingsPanel(d,done)});
  d.insertAdjacentHTML('beforeend','<p><small>Kampung Life 1.2.1 · dibuat oleh FANTA (FANTALABS)</small></p>');
  btn('Kembali',done);
}
