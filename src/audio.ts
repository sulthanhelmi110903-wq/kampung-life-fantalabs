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
let wet:AudioBufferSourceNode|undefined;
export function rain(on:boolean){
  if(!ctx||on===!!wet)return;
  if(!on){wet!.stop();wet=undefined;return}
  const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=2200;g.gain.value=.07;
  wet=ctx.createBufferSource();wet.buffer=b;wet.loop=true;wet.connect(f).connect(g).connect(ctx.destination);wet.start();
}
export const cry=(f:number)=>{tone(f,f*.7,.18,.08,'sawtooth');tone(f*1.1,f*.6,.22,.06,'square',.2)};
