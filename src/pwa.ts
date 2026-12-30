/** Daftarkan service worker (hanya hasil build). Versi baru menunggu sampai pemain menekan tombol. */
export function offline(){
  if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
  let asked=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(asked)location.reload()});
  addEventListener('load',()=>{void navigator.serviceWorker.register('/sw.js').then(reg=>{
    const offer=()=>{
      if(!reg.waiting||!navigator.serviceWorker.controller||document.getElementById('update'))return;
      const b=document.createElement('button');b.id='update';b.className='btn';b.textContent='Versi baru siap. Ketuk untuk memuat ulang';
      b.onclick=()=>{asked=true;reg.waiting?.postMessage('skip')};document.body.append(b);
    };
    offer();reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})});
  }).catch(()=>{/* tanpa offline */})});
}
