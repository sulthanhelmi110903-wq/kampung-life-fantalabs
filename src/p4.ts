import Phaser from 'phaser';
import {sheet} from './p3';
import {items,fish} from './items';
import {Save,P4,storeSave} from './save';
import {Folk,Npc} from './npc';
import {cry} from './audio';
import {DPR} from './hd';
type P=[number,number];
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const level=(r=0)=>r>=70?'Sahabat':r>=30?'Akrab':'Kenal';
const warung:P=[1360,470],pasar:P=[1290,790],sawah:P=[700,1060],kolam:P=[3000,1390],bengkel:P=[1280,2265],balai:P=[900,2265],tani:P=[1665,470],lapangan:P=[570,2130],ternak:P=[1620,2300],terminal:P=[1050,2830],tokoIkan:P=[3060,1030];
// nama, 3 titik tujuan berbeda (string = NPC), upah, XP, stamina total, batas menit game.
// Tiap tahap titiknya lain dan berjarak >190px dari tahap sebelumnya (radius aksi 95),
// jadi tidak bisa diselesaikan dengan berdiri di satu tempat menekan Aksi berulang.
const jobs:[string,(P|string)[],number,number,number,number][]=[
 ['Kuli bangunan',[bengkel,balai,lapangan],30000,30,36,150],
 ['Petani: bantu panen',[sawah,[950,1150],[1250,1060]],22000,25,24,150],
 ['Nelayan: antar ikan',[kolam,tokoIkan,pasar],25000,22,14,180],
 ['Kurir paket',[balai,'Bu Wati','Koh Ahong'],28000,28,16,240],
 ['Jaga warung Bu Sri',[warung,pasar,tani],18000,18,12,120],
 ['Montir: bantu bengkel',[bengkel,ternak,terminal],24000,26,24,120],
 ['Pedagang pasar',[pasar,warung,tani],20000,20,15,120]];
const sides:Record<string,[string,number,number]>={'Bu Aminah':['cabai',2,18000],'Koh Ahong':['padi',3,20000],'Pak Made':['pakan',2,18000],'Nenek Ijah':['nasi',1,14000],'Bang Rudi':['cacing',3,8000]};
const dailies:[string,number][]=[['padi',2],['teh',2],['cacing',3],['gorengan',2],['tomat',2]];
const beasts:Record<string,{price:number;prod:string;f:number}>={ayam:{price:40000,prod:'telur',f:900},bebek:{price:50000,prod:'telur',f:500},kambing:{price:250000,prod:'susu',f:330},sapi:{price:500000,prod:'susu',f:140}};
const mains:[string,string,number,(s:Save)=>[number,number]][]=[
 ['Kenal Desa','Bicara dengan 5 warga',15000,s=>[Object.keys(s.talked).length,5]],
 ['Bantu Warga','Selesaikan 2 pekerjaan',30000,s=>[s.p4.done,2]],
 ['Panen Besar','Panen 5 petak lahan sendiri',50000,s=>[s.p4.harvest,5]],
 ['Festival Desa','Akrab dengan 3 warga',100000,s=>[Object.values(s.rel).filter(r=>r>=30).length,3]]];
const achs:[string,number,(s:Save)=>boolean][]=[['Panen Pertama',5000,s=>s.p4.harvest>0],['Ikan Langka',20000,s=>s.p4.rare>0],['Warga Kaya',25000,s=>s.money+s.bank>=500000],['Sahabat Warga',30000,s=>Object.values(s.rel).some(r=>r>=70)]];
const achHint:Record<string,string>={'Panen Pertama':'Panen 1 petak lahan sendiri.','Ikan Langka':'Pancing ikan langka (tingkat Langka atau Legenda).','Warga Kaya':'Uang dan tabungan Rp500.000.','Sahabat Warga':'Keakraban 70 dengan satu warga.'};
export function makeP4(sc:Phaser.Scene,s:Save,folk:Folk,say:(t:string)=>void){
  const q:P4=s.p4,save=()=>storeSave(s),has=(k:string)=>s.inv[k]??0;
  const add=(k:string,n=1)=>{s.inv[k]=has(k)+n;if(s.inv[k]<=0)delete s.inv[k]};
  const pay=(n:number,xp:number,why:string)=>{s.money+=n;s.earned+=Math.max(0,n);s.xp+=xp;s.log=[`H${s.day} ${why} +${rp(n)}`,...s.log].slice(0,12)};
  const now=()=>s.day*1440+s.minutes;
  const point=():P|undefined=>{if(!q.job)return;const t=jobs[q.job.id][1][q.job.step];if(typeof t!=='string')return t;const n=folk.list.find(n=>n.name===t)!;return[n.x,n.y]};
  // simpanan lama: tugas 4 tahap yang sudah jalan 3 tahap dianggap selesai (sekarang cukup 3)
  if(q.job&&q.job.step>=jobs[q.job.id][1].length){const[name,,money,xp]=jobs[q.job.id];q.job=null;q.done++;pay(money,xp,name);save()}
  let cool=0,clock=0;
  function board(){
    if(q.job)return sheet('Papan Kerja',`Sedang: ${jobs[q.job.id][0]}<br>Tahap ${q.job.step+1}/3 · sisa ${Math.max(0,Math.ceil(q.job.end-now()))} menit<br>Ikuti tanda merah di minimap ke titik tahap ini.`,[],[['Batalkan tugas',()=>{q.job=null;save()}]]);
    sheet('Papan Kerja','Tiap pekerjaan sekali sehari · 3 tahap, titik berbeda tiap tahap',jobs.map(([n,path,money,,st,min],id)=>({label:`${n}<br>${rp(money)} · stamina ${st}<br>3 tahap · ${min} menit`,off:q.worked[id]===s.day,fn:()=>{q.job={id,step:0,end:now()+min};q.worked[id]=s.day;save();say(`Tugas diambil. 3 tahap di titik berbeda, ikuti tanda merah di minimap.`)}})));
  }
  function work(){
    const j=q.job!,[name,path,money,xp,st]=jobs[j.id],cost=Math.ceil(st/path.length);
    if(cool>0)return;if(s.stamina<cost)return say('Stamina kurang.');
    s.stamina-=cost;cool=1.5;
    if(++j.step<path.length){const t=path[j.step];say(`${name}: tahap ${j.step}/3 selesai. Lanjut ke titik berikutnya${typeof t==='string'?' (antar ke '+t+')':''}, ikuti tanda merah.`)}
    else{q.job=null;q.done++;pay(money,xp,name);const n=name.includes('warung')?'Bu Sri':name.startsWith('Montir')?'Mas Eko':'';if(n)s.rel[n]=Math.min(100,(s.rel[n]??0)+5);say(`${name} selesai: +${rp(money)}, +${xp} XP`)}
    save();
  }
  function journal(){
    const cells=[] as {label:string;off?:boolean;fn:()=>void}[];
    const m=mains[q.main];
    if(m){const[v,max]=m[3](s);cells.push({label:`UTAMA: ${m[0]}<br>${m[1]} ${Math.min(v,max)}/${max}<br>${v>=max?'Klaim ':''}${rp(m[2])}`,off:v<max,fn:()=>{q.main++;pay(m[2],50,m[0]);save();say(q.main===mains.length?'Festival Desa dimulai! Sukamaju bersorak.':m[0]+' selesai.')}})}
    const[k,n]=dailies[s.day%dailies.length];
    cells.push({label:`HARIAN: setor ${items[k].n} x${n}<br>punya ${has(k)}<br>${q.daily===s.day?'selesai':rp(15000)}`,off:q.daily===s.day||has(k)<n,fn:()=>{add(k,-n);q.daily=s.day;pay(15000,20,'Quest harian');save()}});
    for(const[who,[k,n,money]]of Object.entries(sides))cells.push({label:`${who}: ${items[k].n} x${n}<br>${q.side.includes(who)?'selesai':rp(money)+', bicara padanya'}`,fn:()=>sheet(who,q.side.includes(who)?'Bantuan sudah selesai.':`Bawakan ${items[k].n} x${n} (punya ${has(k)}), lalu ajak ${who} bicara dan pilih Bantu.`,[],[['Kembali',journal]])});
    for(const[a,money]of achs)cells.push({label:`${a}<br>${q.ach.includes(a)?'tercapai':'hadiah '+rp(money)}`,fn:()=>sheet(a,`${achHint[a]}<br>${q.ach.includes(a)?'Sudah tercapai.':'Hadiah '+rp(money)}`,[],[['Kembali',journal]])});
    sheet('Jurnal Quest',`Selesai: ${mains.slice(0,q.main).map(m=>m[0]).join(', ')||'belum ada'}`,cells,q.job?[['Lihat tugas kerja',board]]:[]);
  }
  const relations=()=>{const known=folk.list.filter(n=>s.rel[n.name]);sheet('Relasi',known.length?'Bicara dan beri hadiah sekali sehari':'Belum kenal siapa pun. Ajak warga bicara.',known.map(n=>({label:`${n.name}<br>${n.job}<br>${level(s.rel[n.name])} ${s.rel[n.name]}/100`,fn:()=>sheet(n.name,`Tempat: ${n.job} · Rumah: bersama ${folk.list.filter(m=>m.home===n.home&&m!==n).map(m=>m.name.replace(/\s*\(.*\)/,'')).join(', ')||'sendiri'} (pulang malam/hujan)<br>${level(s.rel[n.name])} ${s.rel[n.name]}/100${s.rel[n.name]<30?', Akrab di 30':s.rel[n.name]<70?', Sahabat di 70':''}<br>${s.talked[n.name]===s.day?'Sudah disapa hari ini':'Belum disapa hari ini'} · ${q.gift[n.name]===s.day?'sudah diberi hadiah':'belum diberi hadiah'}`,[],[['Kembali',relations]])})))};
  function gift(n:string){
    if(q.gift[n]===s.day)return say('Sudah diberi hadiah hari ini.');
    sheet('Beri hadiah',Object.keys(s.inv).some(k=>items[k]&&s.inv[k]>0&&(items[k].food||items[k].water||fish.includes(k)||['telur','susu','padi','cabai','tomat','jagung'].includes(k)))?n:'Belum ada barang yang pantas dihadiahkan. Bawa makanan, minuman, ikan, atau hasil panen.',Object.keys(s.inv).filter(k=>items[k]&&s.inv[k]>0&&(items[k].food||items[k].water||fish.includes(k)||['telur','susu','padi','cabai','tomat','jagung'].includes(k))).map(k=>({k,label:`${items[k].n} x${has(k)}`,fn:()=>{add(k,-1);q.gift[n]=s.day;s.rel[n]=Math.min(100,(s.rel[n]??0)+8);save();say(`${n} senang. Keakraban ${s.rel[n]}.`)}})));
  }
  function talk(n:Npc):[string,()=>void][]{
    const name=n.name,out:[string,()=>void][]=[['Beri hadiah',()=>gift(name)]],side=sides[name];
    if(side&&!q.side.includes(name))out.push([`Bantu: ${items[side[0]].n} x${side[1]}`,()=>{if(has(side[0])<side[1])return say('Barangnya belum cukup.');add(side[0],-side[1]);q.side.push(name);s.rel[name]=Math.min(100,(s.rel[name]??0)+20);pay(side[2],25,'Bantu '+name);save();say('Terima kasih banyak!')}]);
    if((s.rel[name]??0)>=30&&s.day-(q.got[name]??-9)>=3){q.got[name]=s.day;const k=(s.rel[name]??0)>=70?'nasi':'gorengan';add(k);save();say(`${name} memberimu ${items[k].n}.`)}
    return out;
  }
  // ternak: pen tanah opak berpagar (bukan persegi transparan); pagar depan
  // lapisan sendiri agar hewan di dalam tertutup pagar, pemain di selatan di depannya.
  const pen:P=[1630,2390],sprites:Phaser.GameObjects.Image[]=[];
  {
    const[x0,y0]=[pen[0]-130,pen[1]-60],g=sc.add.graphics().setDepth(2);
    g.fillStyle(0x9a7444,1);g.fillRoundedRect(x0,y0,260,120,18);
    g.lineStyle(4,0x6a4a26,1);g.strokeRoundedRect(x0,y0,260,120,18);
    for(let i=0;i<42;i++){const x=x0+16+(i*53)%228,y=y0+14+(i*37)%92;
      g.fillStyle(i%3?0x7d5c30:0xd8b96a,.55);g.fillEllipse(x,y,22,7,10)}
    for(let i=0;i<30;i++){const x=x0+20+(i*67)%220,y=y0+18+(i*41)%84;
      g.lineStyle(2,0xe8cf7a,.7);g.lineBetween(x,y,x+9,y-3)}
    const post=(gr:Phaser.GameObjects.Graphics,x:number,y:number)=>{
      gr.fillStyle(0x5d3d1e,1);gr.fillRect(x-4,y-26,8,26);
      gr.fillStyle(0x8a5a30,1);gr.fillRect(x-4,y-26,8,6)};
    const rail=(gr:Phaser.GameObjects.Graphics,x1:number,y1:number,x2:number,y2:number)=>{
      gr.lineStyle(5,0x8a5a30,1);gr.lineBetween(x1,y1,x2,y2)};
    // pagar belakang + samping
    for(const yy of[y0+8,y0+20])rail(g,x0+4,yy,x0+256,yy);
    for(const x of[x0+4,x0+256]){rail(g,x,y0+8,x,y0+112)}
    for(let x=x0+6;x<=x0+254;x+=31)post(g,x,y0+26);
    for(const x of[x0+6,x0+254])for(let y=y0+52;y<=y0+104;y+=26)post(g,x,y+14);
    // palung air + bal jerami, depth alasnya sendiri
    const tr=sc.add.graphics().setDepth(y0+112);
    tr.fillStyle(0x6a4526,1);tr.fillPoints([{x:x0+14,y:y0+94},{x:x0+66,y:y0+94},{x:x0+60,y:y0+110},{x:x0+20,y:y0+110}],true);
    tr.fillStyle(0x5fb4d0,1);tr.fillEllipse(x0+40,y0+95,44,8,10);
    const hay=sc.add.graphics().setDepth(y0+34);
    hay.fillStyle(0xe0c26a,1);hay.fillCircle(x0+228,y0+24,15);
    hay.lineStyle(2,0xa8842e,1);hay.strokeCircle(x0+228,y0+24,10);hay.strokeCircle(x0+228,y0+24,5);
    // pagar depan + gerbang miring di tengah
    const f=sc.add.graphics().setDepth(pen[1]+62);
    for(const yy of[y0+96,y0+110]){rail(f,x0+4,yy,pen[0]-28,yy);rail(f,pen[0]+28,yy,x0+256,yy)}
    rail(f,pen[0]-28,y0+94,pen[0]+24,y0+104);rail(f,pen[0]-28,y0+112,pen[0]+24,y0+118);
    f.lineStyle(3,0x7a4e28,1);f.lineBetween(pen[0]-24,y0+112,pen[0]+20,y0+96);
    for(let x=x0+6;x<=x0+254;x+=31)if(Math.abs(x-pen[0])>24)post(f,x,y0+120);
    post(f,pen[0]-28,y0+120);post(f,pen[0]+28,y0+120);
  }
  const draw=()=>{sprites.splice(0).forEach(o=>o.destroy());q.animals.forEach((a,i)=>sprites.push(sc.add.image(pen[0]-90+(i%4)*60,pen[1]-15+Math.floor(i/4)*30,a.k).setScale((a.k==='sapi'?1:.75)/DPR)))};
  draw();
  function barn(){
    const cells=Object.entries(beasts).map(([k,b])=>({label:`Beli ${k}<br>${rp(b.price)}`,off:s.money<b.price||q.animals.length>=8+['ayam','sapi'].filter(k=>s.p5.b.includes(k)).length*4,fn:()=>{s.money-=b.price;s.spent+=b.price;q.animals.push({k,fed:0,happy:70,health:100,ready:0});draw();save();cry(b.f);barn()}}));
    q.animals.forEach((a,i)=>cells.push({label:`${a.k} ${i+1}<br>sehat ${a.health} · senang ${a.happy}<br>${a.ready?'ada '+beasts[a.k].prod:a.fed===s.day?'kenyang':'lapar'}`,off:false,fn:()=>one(i)}));
    sheet('Peternakan',`Uang ${rp(s.money)} · pakan ${has('pakan')} (Toko Tani) · susu ${has('susu')} · telur ${has('telur')}`,cells,[['Buat keju (2 susu)',()=>{if(has('susu')<2)return say('Butuh 2 susu segar.');add('susu',-2);add('keju');s.xp+=8;save();say('Keju desa jadi, masuk Tas.');barn()}],['Buat telur asin (3 telur)',()=>{if(has('telur')<3)return say('Butuh 3 telur.');add('telur',-3);add('telurasin',2);s.xp+=8;save();say('Telur asin x2 jadi, masuk Tas.');barn()}]]);
  }
  function one(i:number){
    const a=q.animals[i],b=beasts[a.k],price=Math.round(b.price*.6*a.health/100);cry(b.f);
    const out:[string,()=>void][]=[[`Jual ${rp(price)}`,()=>sheet('Jual hewan?',`${a.k} seharga ${rp(price)}`,[],[['Ya, jual',()=>{q.animals.splice(i,1);pay(price,0,'Jual '+a.k);draw();save();barn()}]])],['Kembali',barn]];
    if(a.fed!==s.day)out.unshift(['Beri pakan',()=>{if(!has('pakan'))return say('Beli pakan di Toko Tani.');if(s.stamina<3)return say('Stamina kurang.');s.stamina-=3;add('pakan',-1);a.fed=s.day;a.happy=Math.min(100,a.happy+10);save();barn()}]);
    if(a.ready)out.unshift([`Ambil ${b.prod}`,()=>{if(s.stamina<3)return say('Stamina kurang.');s.stamina-=3;a.ready=0;add(b.prod);s.xp+=6;save();say(`Dapat ${items[b.prod].n}.`)}]);
    sheet(a.k,`Sehat ${a.health} · senang ${a.happy}`,[],out);
  }
  function newDay(){
    for(let d=q.day;d<s.day;d++)for(const a of q.animals){const fed=a.fed===d;a.happy=Math.max(0,Math.min(100,a.happy+(fed?5:-15)));a.health=Math.max(20,Math.min(100,a.health+(fed?5:-10)));if(fed&&a.happy>=40)a.ready=1}
    q.day=s.day;save();
  }
  const nav=document.createElement('div');nav.id='p4nav';
  for(const[l,f]of[['Jurnal',journal],['Relasi',relations]] as const){const b=document.createElement('button');b.className='btn';b.textContent=l;b.onclick=()=>{if(!document.getElementById('dlg'))f()};nav.append(b)}
  document.getElementById('ui')!.append(nav);
  function tick(dt:number){
    cool-=dt;if((clock+=dt)<.5)return;clock=0;
    if(q.day!==s.day)newDay();
    if(q.job&&now()>q.job.end){q.job=null;say('Waktu tugas habis.');save()}
    for(const[a,money,ok]of achs)if(!q.ach.includes(a)&&ok(s)){q.ach.push(a);pay(money,30,a);save();say(`Achievement: ${a}! +${rp(money)}`)}
    sprites.forEach(o=>o.setFlipX(Math.random()<.15?!o.flipX:o.flipX).setDepth(o.y).setAngle(Math.random()*6-3));
  }
  function find(x:number,y:number):{label:string;run:()=>void;job?:boolean}|undefined{
    const near=(p:P,r:number)=>Math.hypot(x-p[0],y-p[1])<r,t=point();
    if(t&&near(t,95))return{label:'Kerjakan tugas',run:work,job:true};
    if(near(pen,150))return{label:'Peternakan',run:barn};
  }
  return{board,talk,tick,find,point,info:()=>q.job?` · ${jobs[q.job.id][0]} ${Math.max(0,Math.ceil(q.job.end-now()))} mnt`:''};
}
