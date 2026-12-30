import Phaser from 'phaser';
import {dialog,isOpen} from './ui';
import {places,Folk,Npc} from './npc';
import {Save,storeSave} from './save';
const single=['Mas Eko','Bang Rudi','Mpok Lela'];
const rainy=(d:number)=>Math.floor((d-1)/10)%2===1;
const festival=(d:number)=>({10:'Festival Panen',17:'Perayaan 17 Agustus',25:'Pasar Malam'} as Record<number,string>)[d%30]??'';
export const season=(d:number)=>rainy(d)?'Hujan':'Kemarau';
export const weatherFor=(d:number)=>{const r=Math.random();return rainy(d)?(r<.2?0:r<.45?1:2):(r<.8?0:r<.97?1:2)};
// nama, biaya, omzet per karyawan, gaji per karyawan
const branches:[string,string,number,number,number][]=[['terminal','Kios Terminal',750000,45000,20000],['pasar','Lapak Pasar',1200000,60000,25000],['ternak','Peternakan Besar',2500000,95000,35000]];
const story:[string,(s:Save)=>boolean][]=[
 ['Pulang ke Sukamaju: sapa 3 warga',s=>Object.keys(s.talked).length>=3],
 ['Tangan pertama: selesaikan 1 pekerjaan',s=>s.p4.done>=1],
 ['Benih harapan: panen 1 petak sendiri',s=>s.p4.harvest>=1],
 ['Belajar terampil: mainkan 3 mini-game',s=>Object.values(s.u2.play).reduce((a,b)=>a+(b%100),0)>=3],
 ['Orang kepercayaan: akrab dengan 3 warga',s=>Object.values(s.rel).filter(r=>r>=30).length>=3],
 ['Tabungan desa: punya Rp300.000',s=>s.money+s.bank>=300000],
 ['Rumah sendiri: miliki rumah',s=>s.p5.house>0],
 ['Merayakan bersama: ikut 1 festival',s=>s.u2.fest>0],
 ['Membuka lapangan kerja: punya 1 cabang',s=>Object.keys(s.u2.biz).length>0],
 ['Keluarga Sukamaju: menikah atau punya sahabat',s=>s.u2.wed>0||Object.values(s.rel).some(r=>r>=70)]];
export function makeU2(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void){
  const u=s.u2,save=()=>storeSave(s),rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
  const pay=(n:number)=>{s.money+=n;s.earned+=Math.max(0,n)};
  const flags=sc.add.graphics().setDepth(2),[fx,fy]=places.lapangan;
  for(let i=0;i<24;i++){flags.fillStyle(i%2?0xffffff:0xc62f2f);flags.fillTriangle(fx-40+i*18,fy-90,fx-24+i*18,fy-90,fx-32+i*18,fy-70)}
  flags.lineStyle(2,0x4b2f19).lineBetween(fx-40,fy-90,fx+392,fy-90);
  const home=()=>{const n=u.wed?folk.list.find(n=>n.name===u.love):undefined;if(n)n.home='rumah'};home();
  function mini(key:string,title:string,order:string[]|null){
    const used=u.play[key]?Math.floor(u.play[key]/100)===s.day?u.play[key]%100:0:0;
    if(used>=3)return say('Sudah 3 kali hari ini. Coba besok.');
    if(s.stamina<8)return say('Stamina kurang.');
    s.stamina-=8;u.play[key]=s.day*100+used+1;save();
    let hit=0,turn=0,raf=0;
    dialog(title,'',[['Berhenti',()=>cancelAnimationFrame(raf)]]);
    const d=document.getElementById('dlg')!,box=document.createElement('div');d.querySelector('p')!.after(box);
    const end=()=>{cancelAnimationFrame(raf);const g=hit*(key==='mancing'?2000:1500);pay(g);save();d.remove();say(`${title}: ${hit}/5, ${rp(g)}`)};
    const btn=(t:string,f:()=>void)=>{const b=document.createElement('button');b.className='btn';b.textContent=t;b.onpointerdown=f;box.append(b)};
    if(!order){
      box.innerHTML='<div style="position:relative;height:18px;background:#4b2f19"><i style="position:absolute;left:40%;width:20%;height:100%;background:#8fd16a"></i><b style="position:absolute;width:6px;height:100%;background:#fff"></b></div>';
      const m=box.querySelector('b')!;let x=0;const speed=key==='mancing'?650:850;
      const loop=(t:number)=>{if(!m.isConnected)return;x=Math.abs((t/speed)%2-1);m.style.left=x*98+'%';raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
      btn('Ketuk',()=>{if(x>=.4&&x<=.6)hit++;if(++turn>=5)end()});
    }else{
      const ask=()=>{box.innerHTML='';const want=order[Math.floor(Math.random()*order.length)];box.textContent=`${turn+1}/5 pilih: ${want} `;
        for(const o of order)btn(o,()=>{if(o===want)hit++;if(++turn>=5)end();else ask()})};ask();
    }
  }
  const games=()=>dialog('Kerja Sentuh','Lima ronde, maksimal 3 kali sehari per kerja.',[
    ['Panen',()=>mini('panen','Panen Ritme',null)],['Mancing',()=>mini('mancing','Mancing',null)],
    ['Masak',()=>mini('masak','Masak',['Bumbu','Tumis','Air','Angkat'])],['Bengkel',()=>mini('bengkel','Bengkel Baut',['Baut 8','Baut 10','Baut 12'])],
    ['Warung',()=>mini('warung','Layani Antrean',['Teh','Nasi','Gorengan'])],['Tutup',()=>{}]]);
  const business=()=>dialog('Cabang Usaha',(u.report||'Belum ada laporan.')+'<br>Maksimal 3 karyawan per cabang.',[
    ...branches.map(([id,n,cost,inc,wage]):[string,()=>void]=>{const w=u.biz[id];return[w===undefined?`Buka ${n} ${rp(cost)}`:`${n}: ${w} karyawan`,()=>{
      if(w===undefined){if(s.money<cost)return say('Uang belum cukup.');s.money-=cost;s.spent+=cost;u.biz[id]=1}else u.biz[id]=w>=3?0:w+1;save();business()}]}),['Tutup',()=>{}]]);
  const journal=()=>{const c=story[u.story],ok=!!c&&c[1](s);
    dialog('Jurnal Cerita',story.map(([t],i)=>i<u.story?`Bab ${i+1} selesai`:i===u.story?`<b>Bab ${i+1}: ${t}</b>`:'').filter(Boolean).join('<br>')||'',[
      ...(ok?[['Klaim hadiah bab',()=>{pay(20000*(u.story+1));u.story++;save();journal()}] as [string,()=>void]]:[]),['Tutup',()=>{}]])};
  const open=()=>{if(!isOpen())dialog('Desa',`Musim ${season(s.day)}, hari ${s.day}. Festival tiap siklus 30 hari: ke-10, ke-17, ke-25, pukul 16.00-22.00.`,[['Jurnal Cerita',journal],['Kerja Sentuh',games],['Cabang Usaha',business],['Tutup',()=>{}]])};
  const b=document.createElement('button');b.className='btn';b.textContent='Desa';b.style.cssText='position:absolute;width:auto;left:50%;bottom:calc(64px + env(safe-area-inset-bottom));transform:translateX(-50%);pointer-events:auto';b.onclick=open;document.getElementById('ui')!.append(b);
  function newDay(){
    if(u.day&&s.day>u.day){
      // relasi turun bila lebih dari 3 hari tidak disapa
      for(let d=u.day+1;d<=s.day;d++)for(const n in s.rel)if(d-(s.talked[n]??0)>3)s.rel[n]=Math.max(0,s.rel[n]-2);
      let omzet=0,gaji=0;for(const[id,,,inc,wage]of branches){const w=u.biz[id]??0;omzet+=w*inc;gaji+=w*wage}
      const days=Math.min(7,s.day-u.day),laba=(omzet-gaji)*days;
      if(omzet){pay(laba);u.report=`Laporan ${days} hari: omzet ${rp(omzet*days)}, gaji ${rp(gaji*days)}, laba ${rp(laba)}.`}
    }
    u.day=s.day;save();
  }
  return{
    tick(){
      if(u.day!==s.day)newDay();
      const h=s.minutes/60,f=festival(s.day),on=!!f&&h>=16&&h<22;
      flags.setVisible(on);folk.fest=on;
      if(on&&u.day===s.day&&u.play.fest!==s.day&&Math.hypot(s.x-fx-140,s.y-fy-50)<260){u.play.fest=s.day;u.fest++;pay(30000);save();say(`${f}: hadiah ${rp(30000)}`)}
    },
    info:()=>` · ${festival(s.day)||'Musim '+season(s.day)}`,
    talk(n:Npc):[string,()=>void][]{
      const r=s.rel[n.name]??0,out:[string,()=>void][]=[];
      if((s.day+n.i)%20===0&&u.bday[n.name]!==s.day)out.push(['Hadiah ulang tahun (Rp15.000)',()=>{if(s.money<15000)return say('Uang belum cukup.');s.money-=15000;u.bday[n.name]=s.day;s.rel[n.name]=Math.min(100,r+15);save();say('Terima kasih sudah ingat ulang tahunku!')}]);
      if(single.includes(n.name)){
        if(!u.love&&r>=80)out.push(['Ajak pacaran',()=>{u.love=n.name;save();say('Aku senang. Kita jalani pelan-pelan, ya.')}]);
        if(u.love===n.name&&!u.wed&&r>=100)out.push(['Lamar (Rp500.000)',()=>{if(!s.p5.house||s.money<500000)return say('Siapkan rumah dan Rp500.000 dulu.');s.money-=500000;s.spent+=500000;u.wed=s.day;home();save();say('Selamat menikah!')}]);
      }
      return out;
    }};
}
