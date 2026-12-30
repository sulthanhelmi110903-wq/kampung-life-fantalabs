export const input={x:0,y:0,run:false,act:false};
const keys=new Set<string>();
addEventListener('keydown',e=>{keys.add(e.code);if((e.code==='KeyE'||e.code==='Space')&&!e.repeat)input.act=true});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
export function axis(){
  const k=(...c:string[])=>c.some(n=>keys.has(n))?1:0;
  const x=input.x+k('KeyD','ArrowRight')-k('KeyA','ArrowLeft'),y=input.y+k('KeyS','ArrowDown')-k('KeyW','ArrowUp');
  const l=Math.max(1,Math.hypot(x,y));
  return{x:x/l,y:y/l,run:input.run||k('ShiftLeft','ShiftRight')===1};
}
export function touchControls(ui:HTMLElement){
  ui.insertAdjacentHTML('afterbegin','<div class="zone"></div>');
  ui.insertAdjacentHTML('beforeend','<div class="stick"><b></b></div><button class="btn round" id="act" style="right:24px;bottom:110px">Aksi</button><button class="btn round" id="run" style="right:110px;bottom:28px">Lari</button>');
  const stick=ui.querySelector<HTMLElement>('.stick')!,knob=stick.querySelector('b')!;
  // analog mengambang: muncul di titik sentuh pada setengah layar kiri
  const zone=ui.querySelector<HTMLElement>('.zone')!;let id=-1,cx=0,cy=0;
  const move=(e:PointerEvent)=>{let x=(e.clientX-cx)/45,y=(e.clientY-cy)/45;const l=Math.max(1,Math.hypot(x,y));input.x=x/=l;input.y=y/=l;knob.style.transform=`translate(${x*35}px,${y*35}px)`};
  const end=(e:PointerEvent)=>{if(e.pointerId!==id)return;id=-1;input.x=input.y=0;knob.style.transform=stick.style.left=stick.style.top=stick.style.bottom='';stick.classList.remove('on')};
  zone.onpointerdown=e=>{if(id!==-1)return;id=e.pointerId;cx=e.clientX;cy=e.clientY;zone.setPointerCapture(id);stick.style.left=cx-60+'px';stick.style.top=cy-60+'px';stick.style.bottom='auto';stick.classList.add('on');move(e)};
  zone.onpointermove=e=>{if(e.pointerId===id)move(e)};
  zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=end;
  const run=ui.querySelector<HTMLElement>('#run')!;
  run.onpointerdown=e=>{run.setPointerCapture(e.pointerId);input.run=true};
  run.onpointerup=run.onpointercancel=()=>{input.run=false};
  ui.querySelector<HTMLElement>('#act')!.onpointerdown=()=>{input.act=true};
}
