import {loadSettings} from './save';
type Bus='m'|'a'|'s'|'u';
const clips:Record<string,AudioBuffer>={};
export function play(n:string,out:Bus='s'){
  const b=clips[n];if(!ctx||!b)return;const s=ctx.createBufferSource();s.buffer=b;s.connect(bus[out]);s.start();
}
let ctx:AudioContext|undefined,noise:AudioBuffer,river:GainNode,wind:GainNode,beat=0;
const bus={} as Record<Bus,GainNode>;
export function volumes(){
  if(!ctx)return;const c=loadSettings(),v={m:c.vm,a:c.va,s:c.vs,u:c.vu};
  for(const k of Object.keys(v) as Bus[])bus[k].gain.value=c.sound?v[k]:0;
}
function loop(type:BiquadFilterType,freq:number,out:AudioNode){
  const s=ctx!.createBufferSource(),f=ctx!.createBiquadFilter(),g=ctx!.createGain();
  s.buffer=noise;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f).connect(g).connect(out);s.start();return{s,g};
}
export const unlock=()=>{
  if(!ctx){
    ctx=new AudioContext();const lim=ctx.createDynamicsCompressor();lim.connect(ctx.destination);
    for(const k of['m','a','s','u'] as Bus[])(bus[k]=ctx.createGain()).connect(lim);
    for(const n of['peta','menang','mogok','ketuk','taruh','air'])void fetch(`sfx-${n}.wav`).then(r=>r.arrayBuffer()).then(a=>ctx!.decodeAudioData(a)).then(b=>{clips[n]=b}).catch(()=>{});
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    river=loop('bandpass',700,bus.a).g;wind=loop('lowpass',320,bus.a).g;wind.gain.value=.03;volumes();
    // gamelan sederhana: nada pelog, gong tiap 16 ketuk
    const n=[294,311,349,440,466,587],seq=[0,2,3,2,4,3,2,0,3,4,5,4,3,2,1,2];
    setInterval(()=>{if(document.hidden||ctx!.state!=='running')return;const i=beat++%16,f=n[seq[i]];
      if(i%2===0||beat%32>16)tone(f,f,1.4,.035,'sine',0,'m');if(i%4===0)tone(f*2.76,f*2.76,.35,.008,'sine',0,'m');if(!i)tone(73,72,3,.09,'sine',0,'m')},460);
    addEventListener('click',e=>{if((e.target as HTMLElement).closest?.('button'))play('ketuk','u')},true);
  }
  void ctx.resume();
};
document.addEventListener('visibilitychange',()=>{if(ctx)void(document.hidden?ctx.suspend():ctx.resume())});
function tone(f:number,to:number,dur:number,vol:number,type:OscillatorType='sine',delay=0,out:Bus='s'){
  if(!ctx)return;const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(bus[out]);o.start(t);o.stop(t+dur+.02);o.onended=()=>g.disconnect();
}
function hiss(freq:number,dur:number,vol:number){
  if(!ctx)return;const{s,g}=loop('bandpass',freq,bus.s),t=ctx.currentTime;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.stop(t+dur);s.onended=()=>g.disconnect();
}
export const step=(grass=false)=>grass?hiss(2600,.07,.09):tone(110+Math.random()*40,50,.08,.06,'triangle');
export const chirp=()=>{for(let i=0;i<3;i++)tone(2400+Math.random()*900,3600,.09,.025,'sine',i*.13,'a')};
// kokok sintesis WebAudio (buatan sendiri, bukan rekaman)
export const crow=()=>[[500,900,.18,0],[900,800,.15,.22],[850,1100,.2,.4],[1100,500,.7,.63]].forEach(([a,b,d,w])=>tone(a,b,d,.05,'sawtooth',w,'a'));
export const cry=(f:number)=>{tone(f,f*.7,.18,.06,'sawtooth');tone(f*1.1,f*.6,.22,.04,'square',.2)};
export const riverLevel=(v:number)=>{if(ctx)river.gain.setTargetAtTime(v*.12,ctx.currentTime,.4)};
export const sfx={
  dig:()=>{tone(150,60,.14,.14,'triangle');hiss(500,.18,.2)},water:()=>hiss(3200,.5,.14),
  harvest:()=>{hiss(1800,.12,.18);tone(523,784,.15,.06)},splash:()=>{hiss(1100,.35,.25);tone(500,160,.2,.06)},
  coin:()=>play('air','u'),
  quest:()=>play('menang','u')};
let wet:{s:AudioBufferSourceNode}|undefined;
export function rain(on:boolean){
  if(!ctx||on===!!wet)return;
  if(!on){wet!.s.stop();wet=undefined;return}
  const w=loop('lowpass',2200,bus.a);w.g.gain.value=.07;wet=w;
}
