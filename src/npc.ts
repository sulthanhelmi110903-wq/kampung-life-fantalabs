import Phaser from 'phaser';
import {tex,hero} from './art';
type P=[number,number];
const N:P[]=[[560,200],[560,550],[560,900],[560,1945],[560,2950],[250,550],[1150,550],[100,900],[1470,300],[1470,900],[1470,1945],[1470,2950],[2300,900],[3000,900],[3000,1100],[100,1945],[100,2950],[2300,2950],[3300,900]];
const E:number[][]=[[0,1],[1,2],[2,3],[3,4],[5,1],[1,6],[7,2],[2,9],[8,9],[9,10],[10,11],[9,12],[12,13],[13,14],[13,18],[15,3],[3,10],[16,4],[4,11],[11,17]];
const near=(p:P)=>N.reduce((b,n,i)=>Math.hypot(n[0]-p[0],n[1]-p[1])<Math.hypot(N[b][0]-p[0],N[b][1]-p[1])?i:b,0);
function route(a:P,b:P):P[]{
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<220)return[b];
  const s=near(a),t=near(b),from:number[]=[];from[s]=s;const q=[s];
  for(const u of q)for(const[x,y]of E){const v=x===u?y:y===u?x:-1;if(v>=0&&from[v]===undefined){from[v]=u;q.push(v)}}
  const path:P[]=[b];for(let u=t;u!==s&&from[u]!==undefined;u=from[u])path.unshift(N[u]);path.unshift(N[s]);return path;
}
const homes:P[]=[[240,400],[820,400],[280,785],[970,785],[1665,470],[200,2010],[900,2010],[360,3060],[1100,3060],[2300,830]];
const places:Record<string,P>={warung:[1360,470],pasar:[1290,790],toko:[1665,460],sawah:[700,1060],sawah2:[1250,1280],kebun:[2300,780],sekolah:[330,2860],balai:[900,2260],bengkel:[1280,2260],ternak:[1620,2300],lapangan:[380,2240],terminal:[1050,2830],kolam:[3000,1390],hutan:[2900,840],pos:[900,900],masjid:[690,810],sumur:[620,590]};
/** nama|tempat kerja|topi|baju|celana/kerudung|ucapan khas */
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
Bu Dewi|warung|hijab|#e0a0b0|#b56f82|Saya bantu Bu Sri kalau ramai.`.split('\n').map(l=>l.split('|'));
export interface Npc{name:string;line:string;x:number;y:number;img?:Phaser.GameObjects.Image;i:number;work:P;home:P;goal:string;path:P[];wait:number;look:string[];job:string}
export class Folk{
  list:Npc[]=data.map(([name,w,hat,shirt,pants,line],i)=>{const work:P=[places[w][0]+(i%5-2)*34,places[w][1]+(i%3)*22],home:P=[homes[i%10][0]+(i%4)*24-36,homes[i%10][1]+(i%2)*18];
    return{job:w,name,line,i,work,home,x:work[0],y:work[1],goal:'',path:[],wait:0,look:[shirt,pants,hat]}});
  constructor(private sc:Phaser.Scene){}
  face(n:Npc){const c=document.createElement('canvas');c.width=c.height=72;const full=document.createElement('canvas');full.width=96;full.height=126;hero(full.getContext('2d')!,0,0,n.look[0],n.look[1],n.look[2]);c.getContext('2d')!.drawImage(full,12,0,72,72,0,0,72,72);return c.toDataURL()}
  private plan(n:Npc,h:number,rain:boolean):[string,P]{
    if(n.name==='Bu Sri')return['w',n.work];
    if(n.name==='Pak Polisi')return rain?['b',[900,2010]]:Math.floor(h/2)%2?['p1',[1400,900]]:['p2',[300,900]];
    if(h<6||h>=18.5||rain)return['h',n.home];
    if(h>=12&&h<13&&!n.name.startsWith('Pak Darto'))return['i',[places.warung[0]-120+n.i*7,places.warung[1]+60]];
    if(h>=16.5)return['n',[places.lapangan[0]+(n.i%8)*40,places.lapangan[1]+(n.i%4)*35]];
    return['w',n.work];
  }
  update(dt:number,h:number,rain:boolean,px:number,py:number,v:Phaser.Geom.Rectangle){
    for(const n of this.list){
      const far=Math.hypot(n.x-px,n.y-py)>900;n.wait+=dt;if(far&&n.wait<.5)continue;const d=n.wait;n.wait=0;
      const[goal,to]=this.plan(n,h,rain);
      if(n.goal!==goal){if(!n.goal){n.x=to[0];n.y=to[1];n.path=[]}else n.path=route([n.x,n.y],to);n.goal=goal}
      let dir=0,f=0;const stop=Math.hypot(n.x-px,n.y-py)<75,next=n.path[0];
      if(next&&!stop){const dx=next[0]-n.x,dy=next[1]-n.y,l=Math.hypot(dx,dy),s=(rain?130:75)*d;
        if(l<=s){[n.x,n.y]=next;n.path.shift()}else{n.x+=dx/l*s;n.y+=dy/l*s}
        dir=Math.abs(dx)>Math.abs(dy)?(dx<0?1:2):(dy<0?3:0);f=1+Math.floor(this.sc.time.now/130+n.i)%4}
      const indoors=goal==='h'&&!n.path.length&&(h>=20||h<5.5||rain);
      const seen=!indoors&&n.x>v.x-80&&n.x<v.right+80&&n.y>v.y-20&&n.y<v.bottom+130;
      if(!seen){n.img?.setVisible(false);continue}
      const key=`n${n.i}_${dir}${f}`;if(!this.sc.textures.exists(key))tex(this.sc,key,96,126,c=>hero(c,dir,f,n.look[0],n.look[1],n.look[2]));
      n.img??=this.sc.add.image(n.x,n.y,key).setOrigin(.5,.9).setScale(n.look[2]==='anak'?.82:1);
      n.img.setTexture(key).setPosition(n.x,n.y).setDepth(n.y).setVisible(true);
    }
  }
  visible(n:Npc){return !!n.img?.visible}
}
