import Phaser from 'phaser';
import {tex,hero,WALK,BLINK,WORK} from './art';
import {Nav,P} from './nav';
import {DPR} from './hd';
import {RoomId,doorOf} from './places';
export const places:Record<string,P>={warung:[1360,470],pasar:[1290,790],toko:[1665,460],sawah:[700,1060],sawah2:[1250,1280],kebun:[2300,780],sekolah:[330,2860],balai:[900,2260],bengkel:[1280,2260],ternak:[1620,2300],lapangan:[380,2240],terminal:[1050,2830],kolam:[3000,1390],hutan:[2900,840],pos:[900,900],masjid:[690,810],sumur:[620,590],bebas:[900,900]};
/** nama|tempat kerja|abaikan|warna baju|abaikan|ucapan khas — semua NPC rig Claude sama, beda warna baju + gaya rambut saja */
const data=`Bu Sri|warung||#c4674a|#5a3b55|Es teh paling segar ada di sini, Nak.
Pak Darto (Petani)|sawah|caping|#5d7a3f|#3b3428|Padi sudah menguning, butuh tangan tambahan.
Bu Aminah|pasar|hijab|#7b4f9e|#7b4f9e|Sayur pagi ini baru dipetik.
Pak Polisi|pos|polisi|#3d67a8|#25365c|Jalan hati-hati, dekat terminal ramai.
Dimas (Siswa)|sekolah|anak|#f4f1e8|#a32f2a|Besok ulangan, aku belum belajar.
Kakek Wiryo|masjid|kakek|#8c8372|#3b2f26|Dulu sungai ini tempat kami berenang.
Bu Ratna (Guru)|sekolah|hijab|#2f7a6a|#2f7a6a|Anak-anak sedang belajar membaca.
Siti|sekolah|hijab|#f4f1e8|#a32f2a|Aku suka menggambar gunung.
Budiman|sekolah|anak|#f4f1e8|#a32f2a|Nanti sore main bola, ya!
Ayu|sekolah||#f4f1e8|#a32f2a|Perpustakaan sekolah punya buku baru.
Pak Joko|sawah2|caping|#8a6a3f|#3b3428|Air irigasi harus dijaga bergiliran.
Bu Wati|sawah|caping|#b5574a|#4a3a55|Saya bawakan bekal untuk yang di sawah.
Mas Eko|bengkel|polisi|#3a4a55|#22282e|Rantai motor kendur? Nanti saya cek.
Pak Slamet|bengkel||#55606a|#2b2b2b|Ban bocor paling sering di jalan kebun.
Pak Herman|terminal|polisi|#2f8a9a|#25365c|Bus ke kota berangkat tiap pagi.
Mbak Rini|terminal|hijab|#d9a13b|#8a5a30|Saya menunggu kiriman dari kota.
Pak Udin|terminal|caping|#a8603a|#3b2f26|Ojek siap antar, tapi nanti ya.
Bu Endang|pasar|hijab|#c0567a|#9a3f60|Cabai lagi mahal, pintar-pintar menawar.
Koh Ahong|toko||#e8e2d0|#2d3a55|Paku, sabun, baterai, semua ada.
Mpok Lela|pasar||#d8703a|#3a5a48|Gorengan hangat, mumpung masih ada!
Pak Surya (Kades)|balai|kakek|#4a6a3f|#2b2b2b|Gotong royong hari Minggu, jangan lupa.
Bu Lina|balai|hijab|#4a6fa5|#35507a|Surat keterangan bisa diurus di balai desa.
Pak Made|ternak|caping|#7a5a3a|#3b3428|Sapi harus diberi rumput pagi dan sore.
Mbak Tini|ternak|hijab|#6a8a3f|#526b30|Bebek saya suka kabur ke sawah.
Pak Karjo|kebun|caping|#96603a|#4a3527|Pisang di kebun hampir matang.
Bu Yanti|kebun|hijab|#a8485a|#7d3040|Tanah seberang sungai lebih subur.
Pak Anwar (Nelayan)|kolam|caping|#3a6a8a|#2d3a55|Ikan paling lahap waktu pagi.
Bang Rudi|kolam||#c84a3a|#2d3a55|Sabar itu kunci memancing.
Mbah Karto|hutan|kakek|#6a5a45|#3b2f26|Kayu bakar diambil yang sudah jatuh saja.
Nenek Ijah|sumur|hijab|#9a8f80|#6f665a|Air sumur ini tidak pernah kering.
Agus|lapangan||#d23b30|#f4f1e8|Tim kita kekurangan kiper.
Fajar|lapangan|anak|#2f6f8f|#2b2b2b|Lihat tendanganku!
Bayu|lapangan||#4f7d46|#f4f1e8|Lapangan becek kalau habis hujan.
Bu Dewi|warung|hijab|#e0a0b0|#b56f82|Saya bantu Bu Sri kalau ramai.
Pak Bambang|bebas|kakek|#7a6a8a|#3b3428|Pensiun itu enak, jalan pagi keliling desa.
Bu Lastri|bebas|hijab|#c98a3a|#8a5a30|Saya lagi jalan-jalan saja, tidak kerja hari ini.
Mbak Wulan|bebas||#4a9a8a|#2d4a55|Keliling desa sambil cari spot foto bagus.
Mas Dedi|bebas||#8a4a3a|#2b2b2b|Santai dulu, nanti sore nongkrong di saung.
Nenek Painem|bebas|hijab|#a89a8a|#6f665a|Jalan pelan-pelan saja, Nak, yang penting sehat.
Pak Tarman|bebas|caping|#6a7a4a|#3b3428|Saya keliling lihat sawah orang, ikut senang.
Bu Juminten|bebas|hijab|#b56a8a|#7d4060|Habis belanja, mampir duduk dulu di sini.
Mas Galih|bebas||#3a6a9a|#25365c|Libur hari ini, jalan-jalan keliling kampung.`.split('\n').map(l=>l.split('|'));
export interface Npc{name:string;line:string;x:number;y:number;img?:Phaser.GameObjects.Image;i:number;work:P;home:RoomId;goal:string;path:P[];dest?:P;wait:number;look:[string,number];job:string;room?:RoomId;to?:RoomId}
/** Tempat kerja yang punya interior: NPC masuk lewat pintu dan terlihat di dalam. */
const inside:Record<string,RoomId>={warung:'warung',balai:'balai',sekolah:'sekolah',bengkel:'bengkel',toko:'toko'};
const queues:Record<string,[number,number]>={qw:[1345,465],qp:[1270,805]};
// NPC memakai 8 frame jalan penuh; tekstur dibagi per warna baju+gaya rambut agar memori terkendali
/** Kedip sebentar tiap beberapa detik; tiap warga beda waktu. */
export const idleFrame=(now:number,i:number)=>(now+i*730)%3800<150?BLINK:0;
export class Folk{
  fest=false;
  // Keluarga per rumah (indeks npcHouses di places.ts), tepat 3 orang/rumah x 14 rumah = 42 NPC.
  // Urutan sama dengan data di atas; NPC pulang ke rumah keluarganya malam/hujan (plan 'h').
  list:Npc[]=data.map(([name,w,_hat,shirt,_pants,line],i)=>{const work:P=[places[w][0]+(i%5-2)*34,places[w][1]+(i%3)*22];
    const homeOf=[2,5,6,11,1,3,1,1,3,3,5,5,7,7,11,7,11,6,13,6,0,0,8,8,9,9,10,10,10,0,4,4,4,2,12,12,13,2,12,8,9,13];
    return{job:w,name,line,i,work,home:`warga${homeOf[i]}` as RoomId,x:work[0],y:work[1],goal:'',path:[],wait:0,look:[shirt,i%4]}});
  constructor(private sc:Phaser.Scene,private nav:Nav){}
  face(n:Npc){const c=document.createElement('canvas');c.width=c.height=72;const full=document.createElement('canvas');full.width=96;full.height=126;hero(full.getContext('2d')!,0,0,n.look[0],'#3a3f6a','',n.look[1]);c.getContext('2d')!.drawImage(full,12,0,72,72,0,0,72,72);return c.toDataURL()}
  key(n:Npc,dir:number,f:number){const k=`n${n.look[0].slice(1)}_${n.look[1]}_${dir}${f}`;if(!this.sc.textures.exists(k))tex(this.sc,k,96,126,c=>hero(c,dir,f,n.look[0],'#3a3f6a','',n.look[1]),DPR);return k}
  scale(_n:Npc){return 1/DPR}
  /** Siapa antre di mana. Urutan bergeser tiap 8 detik sehingga yang terdepan pindah ke belakang. */
  private lineCache:{k:string;v:Map<Npc,[string,number]>}|undefined;
  private lines(h:number,rain:boolean){
    const ck=`${Math.floor(h)}|${rain}|${Math.floor(this.sc.time.now/30000)}`;
    if(this.lineCache?.k===ck)return this.lineCache.v;
    const out=new Map<Npc,[string,number]>();if(rain){this.lineCache={k:ck,v:out};return out}
    const make=(id:string,who:Npc[])=>{const l=who.slice(0,6),t=Math.floor(this.sc.time.now/30000);l.forEach((n,i)=>out.set(n,[id,(i+l.length-t%l.length)%l.length]))};
    const free=this.list.filter(n=>!inside[n.job]&&n.name!=='Bu Sri'&&n.name!=='Pak Polisi'&&!n.name.startsWith('Pak Darto'));
    if(h>=12&&h<13){make('qw',free.filter(n=>n.i%3===1));make('qp',free.filter(n=>n.i%3===2))}
    else if(h>=7&&h<10)make('qp',free.filter(n=>n.i%4===3));
    this.lineCache={k:ck,v:out};return out;
  }
  private plan(n:Npc,h:number,rain:boolean,line?:[string,number]):[string,P,RoomId?]{
    const go=(goal:string,room:RoomId):[string,P,RoomId]=>{const d=doorOf(room);return[goal,[d.x,d.y],room]};
    if(n.name==='Bu Sri')return go('w','warung');
    if(n.name==='Pak Polisi')return rain?go('h',n.home):Math.floor(h/2)%2?['p1',[1400,900]]:['p2',[300,900]];
    if(this.fest&&!rain)return['f',[places.lapangan[0]+(n.i%8)*40,places.lapangan[1]+(n.i%4)*35]];
    if(h<6||h>=18.5||rain)return go('h',n.home);
    if(line){const[x,y]=queues[line[0]];return[line[0]+line[1],[x+line[1]*52,y]]}
    // aktivitas kehidupan asli bergilir (bukan notif): warga jalan sendiri
    // ibadah, belanja, berobat/bank, mancing/olahraga, lalu kembali kerja
    if(!rain&&n.job!=='bebas'){
      if(h>=6&&h<7&&n.i%4===0)return['a-ibadah',[690+(n.i%6)*38,880]];
      if(h>=10&&h<11&&n.i%5===1)return n.i%10===1?['a-belanja-toko',[2860+(n.i%3)*60-60,2760]]:['a-belanja',[1290+(n.i%6)*40,855]];
      if(h>=13&&h<14&&n.i%7===3)return n.i%14===3?['a-berobat',[800,2460]]:['a-bank',[1240,2460]];
      if(h>=15&&h<16&&n.i%5===2)return n.i%10===2?['a-mancing',[3000+(n.i%4)*50-75,1460]]:['a-olahraga',[380+(n.i%7)*42,2280]];
      if(h>=17&&h<18.5&&n.i%4===3)return['a-ibadah-sore',[690+(n.i%6)*38,880]];
    }
    if(n.job==='bebas'){const titik:[number,number][]=[[1290,790],[1360,520],[690,860],[420,1430],[380,2240],[1050,2830],[900,2310],[620,640],[1910,1010],[3000,1460]];
      const[x,y]=titik[(n.i+Math.floor(h/3))%titik.length];return['b'+Math.floor(h/3),[x+(n.i%5-2)*36,y+(n.i%3)*24]]}
    if(h>=16.5)return['n',[places.lapangan[0]+(n.i%8)*40,places.lapangan[1]+(n.i%4)*35]];
    const room=inside[n.job];return room?go('w',room):['w',n.work];
  }
  update(dt:number,h:number,rain:boolean,px:number,py:number,v:Phaser.Geom.Rectangle){
    const lines=this.lines(h,rain);let budget=2;
    for(const n of this.list){
      const far=Math.hypot(n.x-px,n.y-py)>900;n.wait+=dt;if(far&&n.wait<.25)continue;const d=n.wait;n.wait=0;
      const[goal,to,room]=this.plan(n,h,rain,lines.get(n));
      if(n.goal!==goal){
        if(!n.goal||far){[n.x,n.y]=lines.has(n)?to:this.nav.snap(to);n.path=[];n.goal=goal;n.to=room;n.room=room}
        else if(budget>0){budget--;n.path=this.nav.path([n.x,n.y],to);if(lines.has(n))n.path.push(to);n.goal=goal;n.to=room;n.room=undefined}
      }
      let dir=0,f=0;const stop=Math.hypot(n.x-px,n.y-py)<60;
      if(n.path.length&&!stop){
        let left=(rain?130:80)*d,dx=0,dy=0;
        while(left>0&&n.path.length){const next=n.path[0];dx=next[0]-n.x;dy=next[1]-n.y;const l=Math.hypot(dx,dy);
          if(l<=left){[n.x,n.y]=next;n.path.shift();left-=l}else{n.x+=dx/l*left;n.y+=dy/l*left;left=0}}
        dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);f=1+(Math.floor(this.sc.time.now/(rain?105:145)+n.i*3)%WALK);
        if(!n.path.length&&n.to)n.room=n.to;
      }else{if(n.goal[0]==='q')dir=1;f=n.goal.startsWith('a-')?(Math.floor(this.sc.time.now/900+n.i)%3===2?BLINK:WORK+(Math.floor(this.sc.time.now/450)%2)):idleFrame(this.sc.time.now,n.i)}
      const seen=!n.room&&n.x>v.x-80&&n.x<v.right+80&&n.y>v.y-20&&n.y<v.bottom+130;
      if(!seen){n.img?.setVisible(false);continue}
      const key=this.key(n,dir,f);if(f===0)this.key(n,dir,BLINK);
      n.img??=this.sc.add.image(n.x,n.y,key).setOrigin(.5,.9);
      if(n.img.texture.key!==key)n.img.setTexture(key);n.img.setScale(this.scale(n),this.scale(n)*(f===0?1+Math.sin(this.sc.time.now/520+n.i)*.012:1)).setPosition(n.x,n.y);if(n.img.depth!==n.y)n.img.setDepth(n.y);n.img.setVisible(true);
    }
  }
  visible(n:Npc){return !!n.img?.visible}
}
