// Foto mode dan panel pencapaian + statistik hidup.
import type Phaser from 'phaser';
import type {Save} from './save';
const jumlah=(o:Record<string,number>)=>Object.values(o).reduce((a,b)=>a+b,0);
export const statistik=(s:Save):[string,number][]=>[['Hari hidup',s.day],['Panen',s.p4.harvest],['Ikan ditangkap',jumlah(s.koleksi)],['Misi selesai',s.misiSelesai+s.p4.done],['Total pendapatan (Rp)',s.earned]];
const target:[string,number,number][]=[['Warga Betah: 7 hari',0,7],['Warga Lama: 30 hari',0,30],['Petani Tekun: 25 panen',1,25],['Pemancing: 20 ikan',2,20],['Raja Kolam: 100 ikan',2,100],['Ringan Tangan: 10 misi',3,10],['Andalan Desa: 50 misi',3,50],['Juragan: pendapatan Rp1 juta',4,1000000]];
export const medali=(s:Save)=>{const v=statistik(s);return target.map(([n,i,t])=>({n,ada:Math.min(v[i][1],t),t}))};
const rp=(n:number)=>n.toLocaleString('id-ID');
export function panelStat(d:HTMLElement,s:Save,back:()=>void){
  const m=medali(s),row=(a:string,b:string)=>`<tr><td>${a}</td><td style="text-align:right;padding-left:18px"><b>${b}</b></td></tr>`;
  d.innerHTML=`<h3>Pencapaian ${m.filter(x=>x.ada>=x.t).length}/${m.length}</h3><table style="width:100%;text-align:left">${statistik(s).map(([a,b])=>row(a,rp(b))).join('')}</table><hr><table style="width:100%;text-align:left">${m.map(x=>row(x.n,x.ada>=x.t?'Diraih':`${rp(x.ada)}/${rp(x.t)}`)).join('')}</table>`;
  const b=document.createElement('button');b.className='btn';b.textContent='Kembali';b.onclick=back;d.prepend(b);
}
const BINGKAI:[string,string][]=[['Polos',''],['Kayu','#7a4a24'],['Daun','#3f7a3a'],['Polaroid','#f6efdc']];
export function fotoMode(sc:Phaser.Scene,back:()=>void){
  const ui=document.getElementById('ui')!,hidden=Array.from(ui.children) as HTMLElement[];hidden.forEach(e=>e.style.visibility='hidden');
  const d=document.createElement('div');d.id='foto';d.style.cssText='position:fixed;inset:0;pointer-events:auto;z-index:50';ui.append(d);
  const frame=document.createElement('div');frame.style.cssText='position:absolute;inset:0;pointer-events:none;box-sizing:border-box';
  const bar=document.createElement('div');bar.style.cssText='position:absolute;bottom:26px;left:0;right:0;display:flex;gap:8px;justify-content:center';d.append(frame,bar);
  let f=0;
  const show=()=>{const c=BINGKAI[f][1];frame.style.border=c?`18px solid ${c}`:'0';frame.style.borderBottomWidth=f===3?'56px':c?'18px':'0'};
  const btn=(t:string,fn:(b:HTMLButtonElement)=>void)=>{const b=document.createElement('button');b.className='btn';b.style.width='auto';b.textContent=t;b.onclick=()=>fn(b);bar.append(b)};
  btn('Bingkai: Polos',b=>{f=(f+1)%BINGKAI.length;b.textContent='Bingkai: '+BINGKAI[f][0];show()});
  btn('Simpan gambar',()=>sc.game.renderer.snapshot(img=>{
    const im=img as HTMLImageElement,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d')!;g.drawImage(im,0,0);
    const col=BINGKAI[f][1],w=Math.round(c.height*.035),bw=f===3?w*3:w;
    if(col){g.fillStyle=col;g.fillRect(0,0,c.width,w);g.fillRect(0,c.height-bw,c.width,bw);g.fillRect(0,0,w,c.height);g.fillRect(c.width-w,0,w,c.height)}
    if(f===3){g.fillStyle='#4a3527';g.font=`${w*1.4}px sans-serif`;g.textAlign='center';g.fillText('Desa Sukamaju',c.width/2,c.height-w)}
    const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='kampung-life.png';a.click();
  }));
  btn('Selesai',()=>{d.remove();hidden.forEach(e=>e.style.visibility='');back()});
}
