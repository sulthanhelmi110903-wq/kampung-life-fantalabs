import {loadSettings,storeSettings,exportData,importData,loadSave} from './save';
import {volumes} from './audio';
export function settingsPanel(d:HTMLElement,done:()=>void){
  const c=loadSettings();
  const vol=([['vm','Musik'],['va','Suasana'],['vs','Efek'],['vu','UI']] as const).map(([k,n])=>`<label class="vol">${n}<input type="range" data-k="${k}" min="0" max="1" step="0.05" value="${c[k]}"></label>`).join('');
  const q=c.eco?0:c.quality??2;
  const tog:[string,string,()=>object][]=[
    ['Suara',c.sound?'Nyala':'Bisu',()=>({sound:!c.sound})],['Grafis',['Hemat','Sedang','Tinggi'][q],()=>({quality:(q+1)%3,eco:(q+1)%3===0})],
    ['Partikel',c.particles?'Nyala':'Mati',()=>({particles:!c.particles})],['Kamera',c.zoom<1?'Jauh':c.zoom>1?'Dekat':'Normal',()=>({zoom:c.zoom<1?1:c.zoom>1?.85:1.25})],
    ['Mesin gambar (muat ulang)',(()=>{try{return localStorage.getItem('kl.gluser')==='webgl'?'WebGL':'Canvas'}catch{return 'Canvas'}})(),()=>{try{const cur=localStorage.getItem('kl.gluser')==='webgl';localStorage.setItem('kl.gluser',cur?'canvas':'webgl')}catch{}return{gl:!c.gl}}],
    ['Penghitung FPS',c.fps?'Nyala':'Mati',()=>({fps:!c.fps})]];
  d.innerHTML=`<h3>Pengaturan</h3>${vol}`;
  d.querySelectorAll('input').forEach(i=>i.oninput=()=>{storeSettings({...loadSettings(),[i.dataset.k!]:+i.value});volumes()});
  const btn=(t:string,f:()=>void)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onclick=f;d.append(b)};
  for(const[n,v,f]of tog)btn(`${n}: ${v}`,()=>{storeSettings({...loadSettings(),...f()});volumes();settingsPanel(d,done)});
  d.insertAdjacentHTML('beforeend','<p><small>FPS layar: <b class="livefps">...</b><br>Kampung Life ${__VERSI__} · dibuat oleh FANTA (FANTALABS)</small></p>');
  const el=d.querySelector('.livefps')!;let n=0,t0=performance.now();
  const tick=(t:number)=>{if(!el.isConnected)return;n++;if(t-t0>=1000){el.textContent=String(Math.round(n*1000/(t-t0)));n=0;t0=t}requestAnimationFrame(tick)};requestAnimationFrame(tick);
  btn('Ekspor Data',()=>{
    const data=exportData();
    if(!data.save){alert('Belum ada simpanan untuk diekspor. Main dulu, lalu kembali ke sini.');return}
    const name=`kampung-life-data-${data.save.name}-hari${data.save.day}.json`;
    const json=JSON.stringify(data,null,2);
    const native=(window as unknown as {KampungNative?:{exportData?:(j:string,n:string)=>void}}).KampungNative;
    if(native?.exportData){native.exportData(json,name);return}
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));a.download=name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  });
  btn('Impor Data',()=>{
    const inp=document.createElement('input');
    inp.type='file';inp.accept='.json,application/json';
    inp.onchange=async()=>{
      const f=inp.files?.[0];if(!f)return;
      let raw:unknown;try{raw=JSON.parse(await f.text())}catch{alert('Berkas tidak bisa dibaca sebagai JSON.');return}
      const cur=loadSave();
      if(cur&&!confirm(`Impor akan menimpa simpanan sekarang (${cur.name}, hari ${cur.day}). Lanjutkan?`))return;
      const r=importData(raw);
      if(!r.ok){alert(r.error);return}
      alert(`Data ${r.name} hari ${r.day} berhasil diimpor. Game dimuat ulang.`);
      location.reload();
    };
    inp.click();
  });
  btn('Kembali',done);
}
