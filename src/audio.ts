let ctx:AudioContext|undefined;
export const unlock=()=>{ctx??=new AudioContext();void ctx.resume()};
function tone(f:number,to:number,dur:number,vol:number,type:OscillatorType='sine',delay=0){
  if(!ctx)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur);
}
export const step=()=>tone(110+Math.random()*40,50,.08,.06,'triangle');
export const chirp=()=>{for(let i=0;i<3;i++)tone(2400+Math.random()*900,3600,.09,.025,'sine',i*.13)};
