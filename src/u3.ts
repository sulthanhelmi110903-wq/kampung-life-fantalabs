import Phaser from 'phaser';
import {tex,hero} from './art';
import {DPR} from './hd';
import {dialog,isOpen} from './ui';
import {zones} from './world';
import {Save,storeSave} from './save';
import {items} from './items';

interface Kid{name:string;born:number;love:number;smart:number;did:Record<string,number>}
/** Disimpan sebagai field tambahan; save lama tanpa u3 tetap terbaca. */
interface U3{kids:Kid[];done:string[]}
const goods=['cabai','tomat','jagung','singkong','telur','susu','nasi','teh','cacing','pakan'];
/** Harga jual berubah tiap hari, 85% sampai 115%, sama untuk hari yang sama. */
export const priceRate=(k:string,day:number)=>{let h=day*31;for(const c of k)h=(h*33+c.charCodeAt(0))%9973;return .85+(h%31)/100};

export function makeU3(sc:Phaser.Scene,s:Save,say:(t:string)=>void){
  const box=s as Save&{u3?:Partial<U3>};
  const u:U3={kids:(Array.isArray(box.u3?.kids)?box.u3.kids:[]).filter(k=>k&&typeof k.name==='string'&&Number.isFinite(k.born)).slice(0,2)
    .map(k=>({name:k.name.slice(0,16),born:k.born,love:Number.isFinite(k.love)?k.love:0,smart:Number.isFinite(k.smart)?k.smart:0,did:k.did&&typeof k.did==='object'?k.did:{}})),
    done:(Array.isArray(box.u3?.done)?box.u3.done:[]).filter(x=>typeof x==='string')};box.u3=u;
  const imgs:Phaser.GameObjects.Image[]=[];
  const age=(k:Kid)=>s.day-k.born;
  const stage=(k:Kid)=>age(k)<6?'Bayi':age(k)<14?'Balita':'Anak sekolah';
  const spot=(k:Kid,i:number):[number,number]=>{const h=s.minutes/60;return age(k)>=14&&h>=7&&h<12?[330+i*50,2860]:[300+i*46,400]};
  const act=(k:Kid,id:string,run:()=>boolean)=>{if(k.did[id]===s.day)return say('Sudah dilakukan hari ini.');if(run()){k.did[id]=s.day;k.love++;storeSave(s)}};
  const kidMenu=(k:Kid)=>dialog(k.name,`${stage(k)}, umur ${age(k)} hari. Sayang ${k.love}, pintar ${k.smart}.`,[
    ['Bermain',()=>act(k,'main',()=>{say(k.name+' tertawa senang.');return true})],
    ['Beri nasi',()=>act(k,'makan',()=>{if(!s.inv.nasi){say('Perlu 1 nasi.');return false}if(!--s.inv.nasi)delete s.inv.nasi;say(k.name+' makan lahap.');return true})],
    ...(age(k)>=14?[['Bantu PR',()=>act(k,'pr',()=>{k.smart++;say('PR selesai.');return true})] as [string,()=>void]]:[]),
    ['Tutup',()=>{}]]);
  const zone=()=>zones.findIndex(([,r])=>s.x>=r.x&&s.x<r.x+r.w&&s.y>=r.y&&s.y<r.y+r.h);
  const quest=(i:number)=>{const name=zones[i][0],k=goods[i%goods.length],n=1+i%3,pay=8000+i*1500;
    dialog('Tugas '+name,`Warga di sini butuh ${n} ${items[k].n}. Hadiah Rp${pay.toLocaleString('id-ID')}. Kamu punya ${s.inv[k]??0}.`,[
      ['Serahkan',()=>{if((s.inv[k]??0)<n)return say('Barang belum cukup.');s.inv[k]-=n;if(s.inv[k]<=0)delete s.inv[k];s.money+=pay;s.earned+=pay;u.done.push(name);storeSave(s);say('Tugas '+name+' selesai.')}],['Nanti',()=>{}]])};
  const btn=document.createElement('button');btn.className='btn';btn.id='ctx';document.getElementById('ui')!.append(btn);
  const tick=()=>{
    // anak pertama lahir 5 hari setelah menikah, anak kedua 20 hari kemudian
    if(s.u2.wed&&u.kids.length<2){const due=u.kids.length?u.kids[0].born+20:s.u2.wed+5;
      if(s.day>=due){const first=!u.kids.length,name=first?s.hidup.child||'Sari':'Bagus';u.kids.push({name,born:first&&s.hidup.born||s.day,love:0,smart:0,did:{}});say(name+' lahir. Selamat!');storeSave(s)}}
    let near:Kid|undefined,best=70;
    u.kids.forEach((k,i)=>{
      const[x,y]=spot(k,i),key='kid'+i;
      if(!imgs[i]){tex(sc,key,96,126,c=>hero(c,0,0,i?'#2f6f8f':'#d9783a','#3a3f6a','',i?1:3),DPR);imgs[i]=sc.add.image(x,y,key).setOrigin(.5,.91)}
      imgs[i].setPosition(x,y).setDepth(y).setScale(Math.min(.75,.4+age(k)*.022)/DPR);
      const d=Math.hypot(s.x-x,s.y-y);if(d<best){best=d;near=k}
    });
    const z=zone(),open=z>=0&&!u.done.includes(zones[z][0]);
    btn.hidden=!!document.getElementById('ui')?.dataset.room||(!near&&!open);btn.textContent=near?near.name:'Tugas area';
    btn.onclick=()=>{if(!isOpen())near?kidMenu(near):quest(z)};
  };
  tick();const t=sc.time.addEvent({delay:400,loop:true,callback:tick});
  sc.events.once('shutdown',()=>{t.remove();btn.remove()});
}
