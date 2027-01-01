import {sold,marketBonus} from './u4';
import {rainy,festival} from './kalender';
import {priceRate} from './u3';
import Phaser from 'phaser';
import {items,icon,fish} from './items';
import {resep,bahan,bisa} from './resep';
import {nodes} from './nodes';
import {toko} from './gaya';
import {close} from './ui';
import {semuaIkan,semuaUmpan,semuaJoran,joranAktif,undi,TIER,joranBaru,umpanBaru} from './pancing';
import type {Joran} from './pancing';
import {tex,dab} from './art';
import {riverX} from './world';
import {Save,storeSave} from './save';
const rp=(n:number)=>'Rp'+n.toLocaleString('id-ID');
export const lvl=(xp:number)=>1+Math.floor(Math.sqrt(xp/50));
const crops:Record<string,[number,string]>={padi:[600,'#e0c040'],cabai:[480,'#d2453a'],tomat:[420,'#e8693a'],jagung:[540,'#f0cc3a'],singkong:[720,'#a8805a']};
export type Cell={img?:string;k?:string;label:string;off?:boolean;fn:()=>void};
let lastScroll={title:'',top:0,at:0};
export function sheet(title:string,sub:string,cells:Cell[],buttons:[string,()=>void][]=[]){
  // jual/beli menggambar ulang panel yang sama: pertahankan posisi scroll agar tidak loncat ke atas
  const prev=document.getElementById('dlg'),keep=prev?.dataset.sheet===title?prev.scrollTop:lastScroll.title===title&&Date.now()-lastScroll.at<3000?lastScroll.top:0;
  close();const d=document.createElement('div');d.id='dlg';d.className='panel sheet';d.dataset.sheet=title;d.innerHTML=`<h3>${title}</h3><p>${sub}</p><div class="cells"></div>`;
  const grid=d.querySelector('.cells')!;
  for(const c of cells){const b=document.createElement('button');b.className='cell';b.disabled=!!c.off;b.innerHTML=(c.img?`<img src="${c.img}" width="48" height="63" alt="">`:c.k?icon(c.k):'')+`<span>${c.label}</span>`;b.onclick=()=>{lastScroll={title,top:d.scrollTop,at:Date.now()};close();c.fn()};grid.append(b)}
  for(const[l,fn]of[...buttons,['Tutup',()=>{}] as [string,()=>void]]){const b=document.createElement('button');b.className='btn'+(l==='Tutup'?' tenang':'');b.textContent=l;b.onclick=()=>{lastScroll={title,top:d.scrollTop,at:Date.now()};close();fn()};d.append(b)}
  document.getElementById('ui')!.append(d);
  if(keep){d.scrollTop=keep;requestAnimationFrame(()=>{if(d.isConnected)d.scrollTop=keep})}
}
export const shops:Record<string,{name:string;sell:string[];buys:string[];bonus?:number}>={
  warung:{name:'Warung Bu Sri',sell:['teh','kopi','nasi','gorengan'],buys:['ikanbakar']},
  bumbu:{name:'Lapak Bumbu Bu Endang',sell:['cabai','tomat'],buys:['cabai','tomat']},
  gorengan:{name:'Gorengan Mpok Lela',sell:['gorengan','teh'],buys:[]},
  pasar:{name:'Pasar Desa',sell:['cabai','tomat','singkong'],buys:['padi','cabai','tomat','jagung','singkong','telur','susu',...fish,'batu','besi','emas','pisang','mangga','nasgor','pepes','kolak','rujak','tahu','tempe','kedelai','keripiktahu','susukedelai','keju','telurasin','koi_hias','cupang_hias','louhan_hias','cokelat','parfum','jamtangan','sepatukota','kopikota','mainankota','daunteh','permata','kerang','ikanlaut','madu','hp_kota','laptop','jaket_kota','tas_kota','sneakers','kamera']},
  tani:{name:'Toko Tani',sell:['b_padi','b_cabai','b_tomat','b_jagung','b_singkong','pupuk','pakan','cangkul','sekop','penyiram','keranjang','karung','payung','kedelai'],buys:[]},
  bengkel:{name:'Bengkel Desa',sell:['cangkul','sekop','pancing',...joranBaru.map(j=>j.k)],buys:[]},
  ikan:{name:'Toko Ikan',sell:['pancing',...joranBaru.map(j=>j.k),'cacing','pelet','udang','lumut',...umpanBaru.map(u=>u.k)],buys:fish,bonus:1.15}};
const places:[string,number,number][]=[['warung',1360,470],['pasar',1290,790],['tani',1665,470],['bengkel',1280,2265],['ikan',3060,1030]];
export function makeP3(sc:Phaser.Scene,s:Save,say:(t:string)=>void,board:()=>void,onSit:(x:number,y:number)=>void=()=>{}){
  const has=(k:string)=>s.inv[k]??0;
  const add=(k:string,n=1)=>{s.inv[k]=has(k)+n;if(s.inv[k]<=0)delete s.inv[k]};
  const money=(n:number,why:string)=>{s.money+=n;if(n<0)s.spent-=n;else s.earned+=n;s.log=[`H${s.day} ${why} ${n<0?'-':'+'}${rp(Math.abs(n))}`,...s.log].slice(0,12)};
  for(const k of['teh','nasi'] as const){if(s[k])add(k,s[k]);s[k]=0}
  const save=()=>storeSave(s);
  function shop(id:string){
    if((s.minutes>=1260||s.minutes<360)&&!festival(s.day))return say('Toko tutup, buka pukul 06.00.');
    const h=shops[id];
    if(s.stockDay!==s.day){s.stockDay=s.day;s.stock={}}
    const cells:Cell[]=h.sell.map(k=>{const sekali=k==='payung'||joranBaru.some(j=>j.k===k),punya=sekali&&has(k)>0,left=punya?0:s.stock[id+k]??(sekali||['cangkul','sekop','penyiram','pancing','keranjang','karung'].includes(k)?1:!rainy(s.day)&&(k==='cabai'||k==='tomat')?4:10),price=items[k].buy??Math.round((items[k].sell??0)*1.6);
      return{k,label:`${items[k].n}<br>Beli ${rp(price)}<br>Stok ${left}`,off:!left||s.money<price,fn:()=>{money(-price,'Beli '+items[k].n);add(k);s.stock[id+k]=left-1;if(k==='cangkul'||semuaJoran.some(j=>j.k===k))s.dur[k]=100;save();shop(id)}}});
    for(const k of h.buys)if(has(k)){const price=Math.round(items[k].sell!*(h.bonus??1)*(has('karung')?1.1:1)*priceRate(k,s.day)*marketBonus(s));
      cells.push({k,label:`${items[k].n} x${has(k)}<br>Jual ${rp(price)}`,fn:()=>{add(k,-1);money(price,'Jual '+items[k].n);sold(s);s.xp+=2;save();shop(id)}})}
    sheet(h.name,`Uang ${rp(s.money)} · Modal ${rp(s.spent)} · Pendapatan ${rp(s.earned)} · Selisih ${rp(s.earned-s.spent)}`,cells,
      id==='pasar'?[['Toko Pakaian',()=>toko(sc,s)]]:id==='bengkel'?[['Perbaiki alat Rp5.000',()=>{if(s.money<5000)return say('Uang kurang.');money(-5000,'Servis alat');s.dur={...s.dur,cangkul:100,pancing:100};for(const j of joranBaru)s.dur[j.k]=100;save();say('Alat seperti baru.')}]]:[]);
  }
  function bag(){
    const cells:Cell[]=Object.keys(s.inv).filter(k=>items[k]&&s.inv[k]>0).map(k=>{const t=items[k];return{k,label:`${t.n} x${s.inv[k]}${s.dur[k]!==undefined?`<br>Awet ${s.dur[k]}%`:''}`,fn:()=>sheet(t.n,`Jumlah ${has(k)}`,[],[
      ...(t.food||t.water?[[t.water?'Minum':'Makan',()=>{add(k,-1);s.food=Math.min(100,s.food+(t.food??0));s.water=Math.min(100,s.water+(t.water??0));if(t.buff)s.buff={k:t.buff,end:s.day*1440+s.minutes+240};save();say(t.n+(t.buff==='kuat'?': stamina awet 4 jam.':t.buff==='hoki'?': hoki mancing 4 jam.':' memulihkan tenaga.'))}] as [string,()=>void]]:[]),
      ...(k==='payung'?[[s.payungPakai?'Simpan payung':'Pakai payung',()=>{s.payungPakai=s.payungPakai?0:1;save();bag()}] as [string,()=>void]]:[]),
      ...(semuaJoran.some(j=>j.k===k)?[['Pakai joran ini',()=>{s.joran=k;save();say(t.n+' dipakai.')}] as [string,()=>void]]:[]),
      ['Buang 1',()=>{add(k,-1);save();bag()}],['Kembali',bag]])}});
    sheet('Tas',`${rp(s.money)} · Tabungan ${rp(s.bank)}<br>Level ${lvl(s.xp)} · Tani ${lvl(s.farmXp)} · Pancing ${lvl(s.fishXp)} · Air siram ${s.can}/10<br>Misi Panen Padi: ${['belum','berjalan','selesai'][s.quest]}`,cells,[['Koleksi ikan',()=>koleksi()],['Riwayat uang',()=>sheet('Riwayat',s.log.join('<br>')||'Belum ada transaksi.',[],[['Kembali',bag]])]]);
  }
  function koleksi(){
    const dapat=semuaIkan.filter(i=>s.koleksi[i.k]).length;
    sheet('Koleksi ikan',`${dapat}/${semuaIkan.length} jenis · S sungai, D dermaga`,semuaIkan.map(i=>({k:i.k,label:`${s.koleksi[i.k]?items[i.k].n:'???'}<br><small>${TIER[i.tier]} · ${i.air==='B'?'S/D':i.air}</small>${s.koleksi[i.k]?`<br>${s.koleksi[i.k]} ekor`:''}`,off:!s.koleksi[i.k],fn:koleksi})),[['Kembali',bag]]);
  }
  const bank=()=>sheet('Koperasi Desa',`Uang ${rp(s.money)} · Tabungan ${rp(s.bank)}`,[],[['Tabung Rp10.000',()=>{if(s.money<10000)return say('Uang kurang untuk menabung Rp10.000.');s.money-=10000;s.bank+=10000;s.log=[`H${s.day} Menabung Rp10.000`,...s.log].slice(0,12);save();bank()}],['Tarik Rp10.000',()=>{if(s.bank<10000)return say('Tabungan kurang dari Rp10.000.');s.bank-=10000;s.money+=10000;save();bank()}]]);
  // lahan
  const need=s.p5.b.includes('kebun')?28:20;while(s.plots.length<need)s.plots.push({t:0,c:'',g:0,w:0,p:0});
  const pos=s.plots.map((_,i):[number,number]=>i<12?[672+(i%3)*80,1215+Math.floor(i/3)*80]:i>=20?[2190+((i-20)%4)*80,2380+Math.floor((i-20)/4)*80]:[2170+(i%4)*80,1180+Math.floor((i-12)/4)*80]);
  for(const[k,col]of[['soil0','#9a7444'],['soil1','#6d4726'],['soil2','#46301c']])tex(sc,k,76,70,c=>{c.fillStyle=col;c.beginPath();c.roundRect(2,2,72,66,9);c.fill();c.strokeStyle='#3a2410';c.lineWidth=3;c.stroke();if(k!=='soil0')for(let y=13;y<66;y+=13){c.fillStyle='#0004';c.fillRect(7,y,62,4);c.fillStyle='#fff2';c.fillRect(7,y-3,62,2)}else for(let i=0;i<30;i++)dab(c,8+(i*23)%60,8+(i*17)%54,4,2,'#7a9a3a')});
  for(const[name,[,col]]of Object.entries(crops))for(let g=0;g<4;g++)tex(sc,`${name}${g}`,70,80,c=>{for(const[x,y]of[[18,66],[50,70],[34,52]]){const h=6+g*11;c.strokeStyle='#4f8a2a';c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h);c.stroke();for(let j=0;j<=g*2;j++)dab(c,x+(j%2?7:-7),y-4-j*h/(g*2+1),8,4,j%3?'#5f9a30':'#9ccc4a');if(g===3)for(const d of[-6,5]){dab(c,x+d,y-h+(d>0?8:2),4.5,5.5,col);dab(c,x+d-1,y-h+(d>0?6:0),1.5,1.5,'#fff')}}});
  // pagar batas tiap kelompok petak, digambar sekali sebagai tekstur
  for(const[k,x,y,c,r]of[['a',672,1215,3,4],['b',2170,1180,4,2],...(need>20?[['c',2190,2380,4,2]]:[])] as [string,number,number,number,number][]){
    tex(sc,'lahan'+k,c*80+8,r*80+8,g=>{g.fillStyle='#8a6a3a';g.fillRect(0,0,c*80+8,r*80+8);g.strokeStyle='#f0d9a8';g.lineWidth=3;g.strokeRect(2,2,c*80+4,r*80+4)});
    sc.add.image(x-44,y-44,'lahan'+k).setOrigin(0).setDepth(0);
  }
  // tanaman hias yang menutupi petak disembunyikan (alpha, agar tidak dinyalakan lagi oleh culling)
  for(const o of sc.children.list){if(!(o instanceof Phaser.GameObjects.Image)||o.depth<=10||/^(lahan|soil|p\d|kid)/.test(o.texture.key))continue;const b=o.getBounds();
    if(pos.some(([x,y])=>b.right>x-30&&b.x<x+30&&b.bottom>y-20&&b.y<y+28&&o.y>y-35))o.setAlpha(0)}
  const soil=pos.map(([x,y])=>sc.add.image(x,y,'soil0').setDepth(1)),plant=pos.map(([x,y])=>sc.add.image(x,y+32,'padi0').setOrigin(.5,1).setDepth(y+10));
  const stage=(i:number)=>{const p=s.plots[i];return p.c?Math.min(3,Math.floor(p.g/crops[p.c][0]*3)):0};
  const draw=()=>s.plots.forEach((p,i)=>{soil[i].setTexture(`soil${p.t?(p.w>0?2:1):0}`);plant[i].setVisible(!!p.c);if(p.c)plant[i].setTexture(p.c+stage(i))});
  draw();
  // menit = menit game, sama siang (gm per frame) dan tidur (selisih sampai 06.00):
  // lama yang sama selalu memberi tumbuh dan sisa basah yang sama, berapa pun
  // potongan tick-nya. Hujan: tanah tetap basah penuh selama hujan.
  const tick=(menit:number,rain:boolean)=>{hujan=rain;for(const p of s.plots){const laju=p.p?1.5:1;
    if(rain&&p.t){p.w=360;if(p.c)p.g+=menit*laju}
    else{if(p.c&&p.w>0)p.g+=Math.min(menit,p.w)*laju;p.w=Math.max(0,p.w-menit)}}draw()};
  const work=(cost:number)=>{if(s.stamina<cost){say('Stamina kurang. Makan atau istirahat.');return false}s.stamina-=cost;return true};
  function farm(i:number){
    const p=s.plots[i];
    if(!p.t){if(!has('cangkul')||!(s.dur.cangkul>0))return say('Butuh cangkul yang layak (bengkel).');if(!work(6))return;p.t=1;s.dur.cangkul-=2;say('Tanah dicangkul.')}
    else if(!p.c){const seeds=Object.keys(crops).filter(c=>has('b_'+c));if(!seeds.length)return say('Beli benih di Toko Tani.');
      return sheet('Tanam','Pilih benih',seeds.map(c=>({k:'b_'+c,label:`${items['b_'+c].n} x${has('b_'+c)}`,fn:()=>{if(!work(3))return;add('b_'+c,-1);p.c=c;p.g=0;p.p=0;draw();save();say('Ditanam. Siram agar tumbuh.')}})))}
    else if(stage(i)===3){if(!work(5))return;const n=2+(has('keranjang')?1:0)+(Math.random()<lvl(s.farmXp)*.08?1:0);add(p.c,n);say(`Panen ${items[p.c].n} x${n}.`);p.c='';p.t=0;p.w=0;s.xp+=10;s.farmXp+=12;s.p4.harvest++}
    else if(p.w<=0){if(!has('penyiram'))return say('Butuh penyiram.');if(!s.can)return say('Penyiram kosong. Isi di sumur atau sungai.');if(!work(2))return;s.can--;p.w=360;s.farmXp+=2;say('Disiram.')}
    else if(!p.p&&has('pupuk')){add('pupuk',-1);p.p=1;say('Dipupuk. Tumbuh lebih cepat.')}
    else return sheet(items[p.c].n,`Tumbuh ${Math.min(99,Math.floor(p.g/crops[p.c][0]*100))}% · tanah basah`,[],has('sekop')?[['Cabut dengan sekop',()=>{p.c='';draw();save()}]]:[]);
    draw();save();
  }
  function sleep(){
    const min=(1440-s.minutes+360)%1440||1440;if(s.minutes+min>=1440)s.day++;s.minutes=360;tick(min,false);
    s.hp=s.stamina=100;s.food=Math.max(10,s.food-15);s.water=Math.max(10,s.water-20);save();say('Bangun pagi. Badan segar.');
  }
  const rest=()=>!s.p5.house?sheet('Belum punya rumah','Tidur hanya bisa di rumahmu sendiri. Istirahat duduk di saung, atau beli tanah dan rumah lewat panel Milik.',[],[['Duduk di saung',()=>sit()]]):sheet('Tidur','Tidur di rumah sampai pukul 06.00?',fish.filter(has).map(k=>({k,label:`Bakar ${items[k].n}`,fn:()=>{add(k,-1);add('ikanbakar');save();rest()}})),[['Tidur',sleep]]);
  let hujan=false;
  // saung bukan untuk tidur: duduk istirahat dan neduh dari hujan saja
  // duduk sungguhan: karakter duduk diam di bangku, tidak bisa gerak, neduh hujan, tombol Bangun untuk berdiri
  const sit=(x=420,y=1360)=>sheet('Saung',hujan?'Di luar hujan. Duduk neduh di saung, badan tetap kering dan stamina pulih.':'Duduk santai di saung, stamina pulih. Tidur hanya bisa di rumah.',fish.filter(has).map(k=>({k,label:`Bakar ${items[k].n}`,fn:()=>{add(k,-1);add('ikanbakar');save();sit(x,y)}})),
    [[hujan?'Duduk neduh':'Duduk istirahat',()=>onSit(x,y)]]);
  function cook(){
    sheet('Dapur',fish.some(has)?'Bakar ikan hasil tangkapan':'Belum ada ikan mentah. Pancing dulu atau beli makanan di warung.',fish.filter(has).map(k=>({k,label:`Bakar ${items[k].n} x${has(k)}`,fn:()=>{add(k,-1);add('ikanbakar');save();cook()}})),[['Resep',recipes]]);
  }
  function recipes(){
    sheet('Resep dapur','Pilih resep, lalu jumlahnya. Makan hasilnya dari Tas, efek berlaku 4 jam.',Object.keys(resep).map(r=>({k:r,label:`${items[r].n}<br>${bahan(r)} / porsi`,off:!bisa(s.inv,r),fn:()=>jumlahResep(r)})),[['Kembali',cook]]);
  }
  function jumlahResep(r:string){
    const maks=Math.min(...resep[r].map(([k,n])=>Math.floor(has(k)/n))),pilihan=[...new Set([1,5,10,maks])].filter(n=>n>0&&n<=maks);
    if(!pilihan.length)return recipes();
    sheet(`Masak ${items[r].n}`,`Bahan per porsi: ${bahan(r)}<br>Maksimal ${maks} porsi dari bahan di Tas.`,
      pilihan.map(n=>({k:r,label:`Masak x${n}<br><small>pakai ${resep[r].map(([k,m])=>items[k].n+' '+(m*n)).join(', ')}</small>`,fn:()=>{
        if(Math.min(...resep[r].map(([k,m])=>Math.floor(has(k)/m)))<n)return say('Bahan tidak cukup untuk jumlah itu.');
        for(const[k,m]of resep[r])add(k,-m*n);add(r,n);save();say(`${items[r].n} x${n} matang, masuk Tas.`);recipes()}})),
      [['Kembali',recipes]]);
  }
  // ---- mancing ----
  let autoStop:(()=>void)|undefined;
  const hentikanAuto=(pesan?:string)=>{if(!autoStop)return;autoStop();autoStop=undefined;if(pesan)say(pesan)};
  sc.events.once('shutdown',()=>hentikanAuto());
  const siap=():Joran|undefined=>{const j=joranAktif(s.inv,s.dur,s.joran);if(!j)say('Butuh joran yang layak (toko ikan atau bengkel).');return j};
  function lempar(px:number,py:number,dock:boolean){
    const bx=dock?px+110:riverX(py),by=py-(dock?10:0),dir=bx>=px?1:-1;
    const line=sc.add.graphics().setDepth(4000),rod=sc.add.graphics().setDepth(4002);
    // joran dipegang tangan (bukan kepala): pangkal di tangan, benang dari ujung joran
    const tangan:[number,number]=[px+dir*16,py-42];
    let ayun=-1.9; // sudut joran: mulai terangkat ke belakang, menyapu ke depan saat lempar
    const ujung=():[number,number]=>[tangan[0]+Math.cos(ayun)*dir*95,tangan[1]+Math.sin(ayun)*95];
    const gambar=()=>{
      const[ux,uy]=ujung(),mx=(tangan[0]+ux)/2,my=(tangan[1]+uy)/2-7; // lengkung joran
      rod.clear().lineStyle(5,0x6a4526,1).lineBetween(px+dir*2,py-34,tangan[0],tangan[1])
        .lineStyle(3.5,0x8a5a30,1).lineBetween(tangan[0],tangan[1],mx,my)
        .lineStyle(2,0xa57440,1).lineBetween(mx,my,ux,uy)
        .fillStyle(0x3a3f4a,1).fillCircle(tangan[0]+dir*4,tangan[1]+7,6)
        .lineStyle(1.5,0xd8dee6,1).strokeCircle(tangan[0]+dir*4,tangan[1]+7,6);
      line.clear().lineStyle(1.5,0xffffff,.85).lineBetween(ux,uy,bob.x,bob.y);
    };
    const[ux0,uy0]=ujung();
    const bob=sc.add.circle(ux0,uy0,6,0xd2453a).setStrokeStyle(2,0xffffff).setDepth(4001);
    gambar();
    // animasi lempar: joran menyapu, pelampung meluncur dari ujung joran ke air
    const lemparTween=sc.tweens.addCounter({from:-1.9,to:-.55,duration:420,ease:'Sine.inOut',onUpdate:tw=>{ayun=tw.getValue()??ayun;gambar()}});
    sc.tweens.add({targets:bob,x:bx,y:by,duration:650,delay:180,ease:'Sine.out',onUpdate:gambar});
    // goyangan halus ujung joran selama menunggu ikan
    const goyang=sc.time.addEvent({delay:50,loop:true,callback:()=>{if(lemparTween.isPlaying())return;ayun=-.55+Math.sin(sc.time.now/600)*.045;gambar()}});
    return{bob,by,end:()=>{goyang.remove();lemparTween.stop();sc.tweens.killTweensOf(bob);bob.destroy();line.destroy();rod.destroy();save()}};
  }
  const pakai=(b:string,j:Joran)=>{if(!work(4))return false;add(b,-1);s.dur[j.k]=Math.max(0,s.dur[j.k]-2);return true};
  function tangkap(b:string,j:Joran,dock:boolean){
    const i=undi(dock,b,j,buffOn('hoki'));add(i.k);const baru=!s.koleksi[i.k];s.koleksi[i.k]=(s.koleksi[i.k]??0)+1;
    if(i.tier>=2)s.p4.rare++;s.fishXp+=15;s.xp+=8;
    const minggu=Math.floor((s.day-1)/7)+1;
    if(s.day%7===0&&s.usaha.lombaMinggu===minggu){const poin=(i.tier+1)*10+Math.round((items[i.k].sell??0)/10000);s.usaha.lombaSkor+=poin;s.usaha.lombaBest=Math.max(s.usaha.lombaBest,poin);say(`Poin lomba +${poin} (total ${s.usaha.lombaSkor}).`)}
    save();
    say(`Dapat ${items[i.k].n} (${TIER[i.tier]})${baru?', jenis baru!':'.'}`);
  }
  function cast(px:number,py:number,dock:boolean){
    hentikanAuto();
    const j=siap();if(!j)return;
    const baits=semuaUmpan.map(u=>u.k).filter(has);if(!baits.length)return say('Beli umpan di Toko Ikan.');
    const total=baits.reduce((a,b)=>a+has(b),0);
    sheet('Memancing',`${dock?'Kolam dermaga':'Sungai desa'} · ${j.n} (awet ${s.dur[j.k]}%) · pilih umpan, atau auto pakai semua umpan (ganti otomatis saat satu jenis habis)`,
      baits.map(b=>({k:b,label:`${items[b].n} x${has(b)}`,fn:()=>
        sheet(items[b].n,'Manual: tarik sendiri. Auto: jalan terus, tetapi ikan kadang lepas. Bergerak menghentikan auto.',[],
          [['Manual',()=>manual(b,px,py,dock)],['Auto umpan ini saja',()=>auto(b,px,py,dock)],
           [`Auto semua umpan (total x${total})`,()=>auto(b,px,py,dock,true)],['Kembali',()=>cast(px,py,dock)]])})),
      [[`Auto semua umpan (total x${total})`,()=>auto(baits[0],px,py,dock,true)]]);
  }
  function manual(b:string,px:number,py:number,dock:boolean){
    const j=siap();if(!j||!has(b)||!pakai(b,j))return;
    const{bob,by,end}=lempar(px,py,dock);
    sheet('Memancing','Tunggu sampai ikan menggigit...',[],[['Gulung',end]]);const wait=document.getElementById('dlg')!;wait.querySelectorAll('button').forEach(b=>{if(b.textContent==='Tutup')b.onclick=()=>{wait.remove();end()}});
    sc.time.delayedCall((2000+Math.random()*3500)*j.cepat,()=>{if(!wait.isConnected)return end();
      sc.tweens.add({targets:bob,y:by+9,duration:150,yoyo:true,repeat:8});
      const zone=Math.min(55,18+lvl(s.fishXp)*4+j.zona),at=Math.random()*(100-zone);let x=0;const t0=performance.now();
      let pulled=false;
      sheet('Ikan menggigit!',`<div class="reel"><i style="left:${at}%;width:${zone}%"></i><b></b></div>Tarik saat penanda di zona hijau.`,[],[['Tarik',()=>{
        if(pulled)return;pulled=true;
        if(x<at||x>at+zone){end();return say('Lepas. Ikan kabur.')}
        end();tangkap(b,j,dock)}]]);
      const d=document.getElementById('dlg')!,mark=d.querySelector('b')!;d.querySelectorAll('button').forEach(b=>{if(b.textContent==='Tutup')b.onclick=()=>{d.remove();end();say('Joran digulung, ikan lepas.')}});
      // tarik dihitung saat jari menyentuh, bukan saat diangkat
      const tarik=d.querySelector<HTMLButtonElement>('button.btn')!,pull=tarik.onclick!;tarik.onpointerdown=e=>pull.call(tarik,e);
      const move=()=>{if(!d.isConnected)return;const q=((performance.now()-t0)/1300)%2;x=(q>1?2-q:q)*100;mark.style.left=x+'%';requestAnimationFrame(move)};move();
      sc.time.delayedCall(6000,()=>{const open=d.isConnected;if(open){d.remove();end();say('Terlambat ditarik.')}else if(bob.active)end()})});
  }
  // semua=true: pakai semua jenis umpan yang ada; satu jenis habis langsung
  // ganti otomatis ke jenis berikutnya, berhenti hanya bila semua umpan habis
  // (atau joran rusak, stamina habis, bergerak, panel dibuka).
  function auto(awal:string,px:number,py:number,dock:boolean,semua=false){
    hentikanAuto();let b=awal;
    const totalUmpan=()=>semuaUmpan.reduce((a,u)=>a+has(u.k),0);
    const tombol=document.createElement('button');tombol.id='auto';tombol.className='btn';tombol.onclick=()=>hentikanAuto('Auto-mancing berhenti.');
    document.getElementById('ui')!.append(tombol);
    let alat:ReturnType<typeof lempar>|undefined,timer:Phaser.Time.TimerEvent|undefined;
    // awasi gerak: pemain pindah berarti berhenti
    const jaga=sc.time.addEvent({delay:100,loop:true,callback:()=>{if(document.getElementById('dlg'))hentikanAuto('Auto-mancing berhenti karena panel dibuka.');else if(Math.hypot(s.x-px,s.y-py)>6)hentikanAuto('Auto-mancing berhenti karena bergerak.')}});
    autoStop=()=>{jaga.remove();timer?.remove();alat?.end();alat=undefined;tombol.remove()};
    const putaran=()=>{
      const j=joranAktif(s.inv,s.dur,s.joran);
      if(!j)return hentikanAuto('Auto berhenti: joran perlu diservis.');
      if(!has(b)){
        if(!semua)return hentikanAuto('Auto berhenti: umpan habis.');
        const next=semuaUmpan.map(u=>u.k).find(has);
        if(!next)return hentikanAuto('Auto berhenti: semua umpan habis.');
        b=next;say(`Umpan ganti otomatis: ${items[b].n} x${has(b)} (total sisa ${totalUmpan()}).`);
      }
      if(!pakai(b,j))return hentikanAuto();
      const umpan=b;
      tombol.textContent=semua?`Stop auto · ${items[b].n} x${has(b)} · total umpan ${totalUmpan()}`:`Stop auto · ${items[b].n} x${has(b)}`;
      alat=lempar(px,py,dock);
      timer=sc.time.delayedCall((3500+Math.random()*3500)*j.cepat,()=>{
        alat?.end();alat=undefined;
        // peluang berhasil lebih rendah daripada tarik manual yang tepat
        if(Math.random()<Math.min(.85,.55+lvl(s.fishXp)*.03+j.zona*.01))tangkap(umpan,j,dock);else say('Lepas. Ikan kabur.');
        timer=sc.time.delayedCall(900,putaran);
      });
    };
    putaran();
  }
  const buffOn=(k:string)=>s.buff.k===k&&s.day*1440+s.minutes<s.buff.end;
  function find(x:number,y:number):{label:string;run:()=>void}|undefined{
    for(const [i,nd] of nodes.entries())if(Math.hypot(x-nd.x,y-nd.y)<55){
      const now=s.day*1440+s.minutes,left=(s.node[i]??0)-now;
      return{label:nd.label,run:()=>{if(left>0)return say(`Belum siap, ${Math.ceil(left/60)} jam lagi.`);if(!work(nd.mine?8:3))return;s.node[i]=now+nd.wait;
        add(nd.item,nd.mine?1:3);s.xp+=4;save();say(`Dapat ${items[nd.item].n}${nd.mine?'':' x3'}.`)}}}
    const near=(a:number,b:number,r=80)=>Math.hypot(x-a,y-b)<r;
    const i=pos.findIndex(([a,b])=>near(a,b,44));
    if(i>=0){const p=s.plots[i];return{label:!p.t?'Cangkul':!p.c?'Tanam':stage(i)===3?'Panen':p.w<=0?'Siram':'Rawat tanaman',run:()=>farm(i)}}
    const sh=places.find(([,a,b])=>near(a,b));if(sh)return{label:shops[sh[0]].name,run:()=>shop(sh[0])};
    if(near(900,2265))return{label:'Balai Desa',run:()=>sheet('Balai Desa','Mau apa?',[],[['Papan Kerja',board],['Koperasi',bank]])};
    if(near(420,1380,95))return{label:'Saung',run:()=>sit(420,1360)};
    if(near(240,430))return{label:'Istirahat',run:rest};
    const well=near(620,560,90),river=Math.abs(x-riverX(y))<135&&!(y>830&&y<970)&&!(y>2870&&y<3030),pond=x>2880&&x<3120&&y>1150&&y<1445;
    const fill=()=>{s.can=10;s.water=Math.min(100,s.water+(well?40:0));save();say(well?'Minum dan isi penyiram.':'Penyiram terisi.')};
    if(well)return{label:'Sumur',run:fill};
    if(river||pond)return{label:'Air',run:()=>sheet('Tepi air','Mau apa?',[],[['Memancing',()=>cast(x,y,pond)],['Isi penyiram',fill]])};
  }
  return{shop,bag,find,tick,rest,sit,cook,bank,recipes};
}
