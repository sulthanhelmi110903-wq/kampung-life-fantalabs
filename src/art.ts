import Phaser from 'phaser';
type C=CanvasRenderingContext2D;
let seed=7;
export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
/** Ulang urutan acak agar dunia sama setiap kali dibangun. */
export const reseed=()=>{seed=7};
/** k>1: tekstur digambar lebih rapat; gambar yang memakainya harus setScale(1/k). */
export function tex(sc:Phaser.Scene,key:string,w:number,h:number,paint:(c:C)=>void,k=1){
  // 1.30 anti-stuck: tekstur statis dipakai ulang antar-restart scene (beli lahan/
  // bangun/Lanjutkan tidak melukis ulang ratusan tekstur). Yang dinamis (nama,
  // warna cat, penghuni, merek, pose duduk, rumah mabar) selalu dilukis ulang.
  if(sc.textures.exists(key)&&!/^(myhouse|mywarung|kos|pabrik|psit|mabarhouse_)/.test(key))return;
  if(sc.textures.exists(key))sc.textures.remove(key);
  const t=sc.textures.createCanvas(key,Math.ceil(w*k),Math.ceil(h*k))!;t.context.save();t.context.scale(k,k);paint(t.context);t.context.restore();
  // Lapisan material global (skil fantagame texture+normal semu+AO): butiran halus,
  // cahaya kunci kiri-atas dan AO kanan-bawah dipanggang ke SEMUA tekstur objek/map,
  // kecuali tanah besar/langit/air yang sudah berlapis sendiri. Nol biaya per frame.
  if(!/^(ground|g\d|kota_ground|kota_skyline|wave|glow|kota_glow|leaf|puff)/.test(key)){
    const c=t.context,W=t.width,H=t.height;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';
    let sd=key.length*7919+W*31+H;const rr=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    const n=Math.min(2600,Math.max(60,W*H/260));
    for(let i=0;i<n;i++){c.globalAlpha=.05+rr()*.1;c.fillStyle=rr()>.5?'#fff3d6':'#1a0e2e';
      c.fillRect(rr()*W,rr()*H,1+rr()*4,1+rr()*2.4)} // butiran rect: jauh lebih murah dari elips
    c.globalAlpha=1;const g=c.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'rgba(255,226,160,.14)');g.addColorStop(.45,'rgba(255,226,160,0)');
    g.addColorStop(.62,'rgba(26,16,52,0)');g.addColorStop(1,'rgba(26,16,52,.17)');
    c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
  }
  t.refresh();
}
export function dab(c:C,x:number,y:number,rx:number,ry:number,color:string,a=1){
  c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();c.globalAlpha=1;
}
export function brush(c:C,x:number,y:number,w:number,h:number,base:string,tones:string[],n:number){
  c.fillStyle=base;c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let i=0;i<n;i++)dab(c,x+rnd()*w,y+rnd()*h,3+rnd()*16,2+rnd()*7,tones[i%tones.length],.3);
  c.restore();
}
export function grad(c:C,y0:number,y1:number,a:string,b:string){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
export function poly(c:C,p:number[],fill:string|CanvasGradient){c.fillStyle=fill;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
/** Material berlapis untuk dinding/objek datar: serat/nat, noda, highlight tepi, AO alas.
 * kind: papan|bata|beton|kaca|tanah|aspal|kain. Dipanggang, nol biaya per frame. */
export function material(c:C,x:number,y:number,w:number,h:number,kind:string){
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  const tones:Record<string,string[]>={papan:['#fff3d6','#4a2c14'],bata:['#ffffff','#5a3a1c'],beton:['#ffffff','#3a3f46'],kaca:['#ffffff','#1d5a7a'],tanah:['#e8bd75','#5c3b1f'],aspal:['#cfd4d8','#14181c'],kain:['#ffffff','#2a160a']};
  const t=tones[kind]??tones.beton;
  for(let i=0;i<w*h/420;i++)dab(c,x+rnd()*w,y+rnd()*h,2+rnd()*9,1+rnd()*4,t[i%2],.1);
  c.lineWidth=1.2;
  if(kind==='papan'){for(let px=x;px<x+w;px+=13){c.fillStyle='#4a2c144d';c.fillRect(px,y,1.6,h);c.fillStyle='#fff3';c.fillRect(px+2,y,1,h)}
    c.strokeStyle='#4a2c1433';for(let i=0;i<w/26;i++){c.beginPath();c.moveTo(x+rnd()*w,y);c.quadraticCurveTo(x+rnd()*w,y+h/2,x+rnd()*w,y+h);c.stroke()}}
  else if(kind==='bata'){for(let py=y+11;py<y+h;py+=12){c.fillStyle='#5a3a1c2e';c.fillRect(x,py,w,1.5);
    for(let px=x+((py/12)%2)*14;px<x+w;px+=28)c.fillRect(px,py-12,1.5,12)}}
  else if(kind==='beton'){c.strokeStyle='#2f3a4426';for(let px=x+42;px<x+w;px+=42){c.beginPath();c.moveTo(px,y);c.lineTo(px,y+h);c.stroke()}
    for(let py=y+44;py<y+h;py+=44){c.beginPath();c.moveTo(x,py);c.lineTo(x+w,py);c.stroke()}
    for(let i=0;i<w/60;i++){const px=x+rnd()*w;c.fillStyle=grad(c,y,y+h*.5,'#3a3f4633','#3a3f4600');c.fillRect(px,y,3+rnd()*5,h*.5)}}
  else if(kind==='kaca'){for(let px=x;px<x+w;px+=34){poly(c,[px+4,y+h,px+18,y,px+27,y,px+13,y+h],'#ffffff30');
    c.fillStyle='#2f3a44';c.fillRect(px,y,2,h)}c.fillStyle='#fff8';c.fillRect(x,y,w,2)}
  else if(kind==='aspal'){for(let i=0;i<w*h/300;i++)dab(c,x+rnd()*w,y+rnd()*h,1.5+rnd()*3,1+rnd()*2,t[i%2],.25)}
  else if(kind==='kain'){for(let px=x;px<x+w;px+=7){c.fillStyle=px%14?'#0002':'#fff2';c.fillRect(px,y,3,h)}}
  else{for(let i=0;i<w*h/500;i++)dab(c,x+rnd()*w,y+rnd()*h,3+rnd()*8,2+rnd()*4,t[i%2],.16)}
  c.fillStyle=grad(c,y+h-24,y+h,'#140c0600','#140c064d');c.fillRect(x,y+h-24,w,24);
  c.fillStyle=grad(c,y,y+18,'#fff2d02b','#fff2d000');c.fillRect(x,y,w,18);
  c.fillStyle='#ffffff2e';c.fillRect(x,y,3,h);c.fillStyle='#140c0638';c.fillRect(x+w-4,y,4,h);
  c.restore();
}
/** Genteng berlapis: baris sisik, lereng kiri terang kanan gelap, bubungan, lisplang+AO. */
export function roofTiles(c:C,x:number,y:number,w:number,h:number,roof:string){
  c.save();c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w*.2,y);c.lineTo(x+w*.8,y);c.lineTo(x+w,y+h);c.closePath();c.clip();
  c.fillStyle=roof;c.fillRect(x,y,w,h);
  for(let r=0,yy=y+4;yy<y+h+8;yy+=10,r++)for(let xx=x-8+(r%2)*7;xx<x+w+8;xx+=14){
    dab(c,xx,yy+3,7,9,'#2a0a04',.5);dab(c,xx,yy,6.4,9,roof);dab(c,xx-2,yy-2,2,5,'#ffc79a',.5)}
  poly(c,[x+w*.55,y,x+w*.8,y,x+w,y+h,x+w*.68,y+h],'#14082a38');
  poly(c,[x+w*.2,y,x+w*.42,y,x+w*.3,y+h,x,y+h],'#fff2d024');
  c.fillStyle=grad(c,y,y+h,'#fff2d01c','#2a0a0450');c.fillRect(x,y,w,h);c.restore();
  c.fillStyle='#6a2a18';c.beginPath();c.roundRect(x+w*.18,y-5,w*.64,11,5);c.fill();
  c.fillStyle='#ffc79a99';c.fillRect(x+w*.2,y-4,w*.6,2.6);
  c.fillStyle='#4a2010';c.fillRect(x,y+h-3,w,5);c.fillStyle='#140c0655';c.fillRect(x,y+h+2,w,5);
}
/** Jendela berlapis: kusen, kaca gradasi+kilau, palang, gorden, ambang+bayangan, kotak bunga. */
export function windowPane(c:C,x:number,y:number,w:number,h:number,curtain='#c6452e99',flower=false){
  c.fillStyle='#4a2f17';c.fillRect(x-3,y-3,w+6,h+6);
  c.fillStyle=grad(c,y,y+h,'#cfeaf5','#2f6a86');c.fillRect(x,y,w,h);
  poly(c,[x+3,y+h,x+w*.42,y,x+w*.62,y,x+w*.24,y+h],'#ffffff5c');
  poly(c,[x+w*.66,y+h,x+w*.86,y,x+w*.95,y,x+w*.78,y+h],'#ffffff30');
  c.fillStyle=curtain;c.fillRect(x,y,Math.max(5,w*.2),h);c.fillRect(x+w-Math.max(5,w*.2),y,Math.max(5,w*.2),h);c.fillRect(x,y,w,Math.max(4,h*.14));
  c.fillStyle='#4a2f17';c.fillRect(x+w/2-1.5,y,3,h);c.fillRect(x,y+h/2-1.5,w,3);
  c.fillStyle='#6a4526';c.fillRect(x-5,y+h+3,w+10,4);c.fillStyle='#140c0640';c.fillRect(x-5,y+h+7,w+10,4);
  if(flower){c.fillStyle='#7a4e28';c.fillRect(x-2,y+h+7,w+4,8);
    for(let i=0;i<Math.max(3,w/9);i++){dab(c,x+4+i*9,y+h+6,4,3,'#3f7a2e');dab(c,x+4+i*9,y+h+3,2.4,2,['#e86a9a','#ffd23f','#ff7a45'][i%3])}}
}
/** Bayangan lembut berlapis (tiruan PCF), selalu condong ke kanan bawah. */
export const soft=(c:C,x:number,y:number,rx:number,ry:number)=>{for(const k of[1.45,1.2,.95,.65])dab(c,x+rx*.14,y+ry*.1,rx*k,ry*k,'#12200a',.1)};
/** Faset kedalaman bangunan datar (skil fantagame: texture/normal semu + AO + soft shadow,
 * dipanggang ke tekstur, nol biaya per frame): sisi kanan lebih gelap miring, tepi sudut
 * menangkap highlight, alas menggelap (AO kontak tanah), atas terang kena cahaya kunci. */
export function facet(c:C,x:number,y:number,w:number,h:number){
  const sw=Math.max(14,w*.13);
  poly(c,[x+w-sw,y,x+w,y+sw*.55,x+w,y+h,x+w-sw,y+h],'#1a0e2e2e');
  poly(c,[x+w-sw,y,x+w-sw+3,y,x+w-sw+3,y+h,x+w-sw,y+h],'#fff3d633');
  c.fillStyle=grad(c,y+h-26,y+h,'#140c0600','#140c064d');c.fillRect(x,y+h-26,w,26);
  c.fillStyle=grad(c,y,y+22,'#fff2d02e','#fff2d000');c.fillRect(x,y,w,22);
  c.fillStyle='#ffffff26';c.fillRect(x,y,3,h);
}
export function house(c:C,wall:string,roof:string,sign=''){
  const warung=sign.startsWith('WARUNG'),k=warung?1.75:1.5;
  c.save();c.scale(k,k);
  soft(c,118,172,104,15);
  const plank=!sign&&roof!=='#8d4a2e';
  brush(c,28,80,164,86,wall,['#fff3d6','#8a6238'],110);
  if(plank)for(let x=28;x<192;x+=11){c.fillStyle='#4a2c1455';c.fillRect(x,80,1.5,86);c.fillStyle='#fff3';c.fillRect(x+2,80,1,86)}
  else{for(let y=92;y<164;y+=12){c.fillStyle='#5a3a1c22';c.fillRect(28,y,164,1.4);for(let x=28+((y/12)%2)*14;x<192;x+=28)c.fillRect(x,y-12,1.4,12)} // nat bata/plester
    c.strokeStyle='#4a2c1433';c.lineWidth=1;for(const cx of[52,168]){c.beginPath();c.moveTo(cx,96);c.lineTo(cx+4,112);c.lineTo(cx+1,126);c.stroke()}} // retak halus
  // dinding sisi kanan (faset 3D): lebih gelap, jendela kecil, papan miring mengikuti perspektif
  poly(c,[192,80,209,95,209,166,192,166],wall);poly(c,[192,80,209,95,209,166,192,166],'#1a0e2e40');
  c.strokeStyle='#2a160a55';c.lineWidth=1.2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(192,96+i*18);c.lineTo(209,108+i*18);c.stroke()}
  c.fillStyle='#5b3b22';c.fillRect(196,116,10,16);c.fillStyle=grad(c,118,130,'#bfe3ee','#3f6f86');c.fillRect(197.5,118,7,12);
  c.fillStyle='#fff3d633';c.fillRect(28,80,3,86); // tepi kiri kena cahaya kunci
  for(let x=28;x<190;x+=18){c.fillStyle=x%36?'#8f8878':'#aaa391';c.beginPath();c.roundRect(x,155,17,10,4);c.fill();c.fillStyle='#fff3';c.fillRect(x+3,156,10,2)}
  c.fillStyle=grad(c,88,132,'#2a160ab3','#2a160a00');c.fillRect(28,88,181,44); // AO bawah lisplang
  c.fillStyle=grad(c,140,166,'#140c0600','#140c0640');c.fillRect(28,140,181,26); // AO kontak tanah
  c.fillStyle='#4a2f17';c.fillRect(87,105,46,61);c.fillStyle='#6a4526';c.fillRect(90,108,40,58);c.fillStyle='#8b5d33';c.fillRect(94,112,15,52);c.fillRect(111,112,15,52);
  c.strokeStyle='#3a200c66';c.lineWidth=1;for(const x of[98,104,116,122]){c.beginPath();c.moveTo(x,114);c.lineTo(x,162);c.stroke()}
  dab(c,108,140,2,2,'#e6c26a');dab(c,107.4,139.4,.8,.8,'#fff2c0');
  c.fillStyle='#8f8878';c.beginPath();c.roundRect(86,166,48,7,3);c.fill();c.fillStyle='#b9b2a4';c.fillRect(90,166,40,2.4); // anak tangga batu
  dab(c,140,112,9,9,'#ffd27a',.35);c.fillStyle='#3a2a18';c.fillRect(137,102,6,4);dab(c,140,111,3.4,4.4,'#ffdf8a'); // lampu teras
  for(const x of[40,146]){c.fillStyle='#5b3b22';c.fillRect(x-3,105,40,36);c.fillStyle=grad(c,108,138,'#bfe3ee','#3f6f86');c.fillRect(x,108,34,30);
    poly(c,[x+4,138,x+16,108,x+23,108,x+11,138],'#fff5');c.fillStyle='#5b3b22';c.fillRect(x+16,108,3,30);c.fillRect(x,122,34,3);c.fillRect(x-5,141,44,4);
    c.fillStyle=x<100?'#c6452e99':'#2a7a8a99';c.fillRect(x,108,8,30);c.fillRect(x+26,108,8,30);c.fillRect(x,108,34,5); // gorden
    c.fillStyle='#140c0633';c.fillRect(x-5,145,44,4); // bayangan ambang jendela
    if(x<100){c.fillStyle='#7a4e28';c.fillRect(x-2,145,38,7);for(let i=0;i<6;i++){dab(c,x+3+i*6.4,143,3.4,2.6,'#3f7a2e');dab(c,x+3+i*6.4,140.6,2,1.8,['#e86a9a','#ffd23f','#ff7a45'][i%3])}}}
  c.fillStyle=grad(c,162,176,'#b98a55','#6f4a2a');c.fillRect(18,163,184,11);for(let x=18;x<202;x+=20){c.fillStyle='#0003';c.fillRect(x,163,1.5,11)}
  for(const x of[24,190]){c.fillStyle='#6a4526';c.fillRect(x,90,6,74)}
  c.save();c.beginPath();c.moveTo(1,94);c.lineTo(52,16);c.lineTo(168,16);c.lineTo(219,94);c.closePath();c.clip();
  c.fillStyle=roof;c.fillRect(0,0,220,100);
  for(let r=0,y=16;y<98;y+=9,r++)for(let x=-6+(r%2)*6;x<226;x+=12){dab(c,x,y+3,6,8,'#3a1208',.55);dab(c,x,y,5.6,8,roof);dab(c,x-1.5,y-1,1.8,5,'#ffc79a',.45)}
  c.fillStyle=grad(c,16,94,'#fff2d022','#2a0a0455');c.fillRect(0,0,220,100);
  poly(c,[128,16,168,16,219,94,158,94],'#14082a30'); // lereng kanan menjauhi cahaya
  poly(c,[52,16,96,16,66,94,1,94],'#fff2d01f'); // lereng kiri kena cahaya kunci
  c.restore();
  c.fillStyle='#8f3a24';c.beginPath();c.roundRect(48,11,124,10,5);c.fill();c.fillStyle='#ffc79a88';c.fillRect(52,12,116,2.4);
  c.fillStyle='#5a2716';c.fillRect(1,93,218,5);c.fillStyle='#140c064d';c.fillRect(1,98,218,4); // bayangan lisplang
  if(sign.startsWith('WARUNG')){for(let i=0;i<12;i++){const x=20+i*15;poly(c,[x+4,99,x+15,99,x+15,116,x-1,116],i%2?'#fbf6e4':'#2f8a4a');dab(c,x+7,116,8,4,i%2?'#fbf6e4':'#2f8a4a')}
    c.fillStyle='#7a4e28';c.fillRect(30,142,58,24);for(let i=0;i<21;i++){c.fillStyle=['#e8b63a','#4f9a4a','#d4503c','#5aa7c9'][i%4];c.fillRect(34+(i%7)*7.5,123+Math.floor(i/7)*8,6,7);c.fillStyle='#fff7';c.fillRect(35+(i%7)*7.5,123+Math.floor(i/7)*8,1.5,6)}
    c.fillStyle='#5b3b22';for(const y of[130,138])c.fillRect(32,y,54,1.5);c.fillStyle='#b07a42';c.fillRect(134,148,56,7);for(const x of[138,183])c.fillRect(x,155,4,16);for(let i=0;i<6;i++){dab(c,140+i*9,144,4,5,['#e2553d','#f2c037','#7ab33e'][i%3]);dab(c,139+i*9,142,1.3,1.5,'#fff')}}
  if(sign){c.fillStyle='#4d2f17';c.beginPath();c.roundRect(45,60,130,28,5);c.fill();c.fillStyle='#f6e3b0';c.fillRect(49,64,122,20);c.fillStyle='#3d220d';c.font='bold 14px Verdana';c.textAlign='center';c.fillText(sign,110,79,116)}
  c.restore();
  lit(c,.8);
}
const leaves=(c:C,cx:number,cy:number,r:number)=>{const tones=['#23481f','#35662a','#4f8633','#77a83f','#a9c955'];
  tones.forEach((col,k)=>{for(let i=0;i<34-k*5;i++){const a=rnd()*6.3,d=Math.sqrt(rnd())*r*(1-k*.13);dab(c,cx+Math.cos(a)*d-k*3,cy+Math.sin(a)*d*.75-k*5,9-k,6-k*.6,col)}})};
export function tree(c:C){
  c.save();c.scale(1.3,1.3);
  soft(c,110,240,70,15);
  poly(c,[96,242,104,200,100,140,122,140,120,200,132,242],grad(c,140,242,'#4c2f18','#7d5530'));
  c.strokeStyle='#3b2210';c.lineWidth=2;for(const x of[104,111,117]){c.beginPath();c.moveTo(x,232);c.quadraticCurveTo(x-4,190,x,150);c.stroke()}
  for(const[x,y,r]of[[62,130,45],[160,128,45],[110,140,50],[80,80,50],[145,78,48],[112,50,46]])leaves(c,x,y,r);
  for(let i=0;i<70;i++)dab(c,45+rnd()*100,20+rnd()*80,3,2,'#f6f27a',.7);
  for(let i=0;i<14;i++){const x=50+rnd()*115,y=45+rnd()*95;dab(c,x,y,3.5,4,'#e8862a');dab(c,x-1,y-1.5,1.2,1.2,'#ffe2a0')}
  c.lineWidth=5;c.strokeStyle='#5a371b';for(const x of[96,132]){c.beginPath();c.moveTo(110,225);c.quadraticCurveTo(x,236,x+(x<110?-14:14),243);c.stroke()}
  c.restore();
  lit(c);
}
export function bush(c:C){soft(c,40,50,32,7);leaves(c,40,36,24);for(let i=0;i<9;i++)dab(c,16+rnd()*48,18+rnd()*28,3,3,['#f26a6a','#ffd65c','#fff'][i%3]);lit(c,.8)}
export type V=[number,number];
/** Two-bone IK: posisi sendi tengah (lutut/siku). pole menentukan arah tekuk supaya tidak terbalik. */
export function ik(a:V,t:V,l1:number,l2:number,pole:1|-1):[V,V]{
  let dx=t[0]-a[0],dy=t[1]-a[1],d=Math.hypot(dx,dy)||.001;const max=l1+l2-.01;
  if(d>max){dx*=max/d;dy*=max/d;d=max}
  const ang=Math.atan2(dy,dx)+pole*Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
  return[[a[0]+Math.cos(ang)*l1,a[1]+Math.sin(ang)*l1],[a[0]+dx,a[1]+dy]];
}
/** Cahaya kunci dari kiri atas, isi dingin dari kanan bawah, dan rim tipis. Dipanggang ke tekstur (normal semu). */
export function lit(c:C,strength=1){
  const cv=c.canvas,w=cv.width,h=cv.height;if(!w||!h)return;
  c.save();c.setTransform(1,0,0,1,0,0);
  c.globalCompositeOperation='source-atop';
  const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,`rgba(255,226,160,${.3*strength})`);g.addColorStop(.45,'rgba(255,226,160,0)');g.addColorStop(.6,'rgba(30,22,70,0)');g.addColorStop(1,`rgba(30,22,70,${.34*strength})`);
  c.fillStyle=g;c.fillRect(0,0,w,h);
  if(w*h>=26000){ // rim hanya objek besar; frame karakter kecil tidak perlu 3x drawImage
    const rim=document.createElement('canvas');rim.width=w;rim.height=h;const r=rim.getContext('2d')!,k=Math.max(1,Math.round(w/70));
    r.drawImage(cv,0,0);r.globalCompositeOperation='source-in';r.fillStyle='#fff0c8';r.fillRect(0,0,w,h);r.globalCompositeOperation='destination-out';r.drawImage(cv,k,k);
    c.globalAlpha=.5*strength;c.drawImage(rim,0,0)}
  c.restore();
}
/** Jumlah frame karakter: 0 diam, 1-8 jalan, 9 kedip, 10-11 kerja. */
export const WALK=8,BLINK=9,WORK=10;
const debugRig=globalThis.location?.search.includes('debug')??false;
/** dir: 0 bawah, 1 kiri, 2 kanan, 3 atas. Kanvas 96x126, rig prosedural dengan IK kaki dan tangan. */
export function hero(c:C,dir:number,f:number,shirt:string,pants:string,hat='',style=0){
  const walk=f>=1&&f<=WALK,work=f>=WORK,blink=f===BLINK,side=dir===1||dir===2,m=dir===1?-1:1,back=dir===3;
  const ph=walk?(f-1)/WALK*Math.PI*2:0,bob=walk?Math.cos(ph*2)*1.15-.4:work?(f===WORK?1.8:-.6):0,skin='#c98a5e',skin2='#a96d46';
  // skil fantagame gerakan: gait+foot locking, counter rotation bahu/pinggul, additive lean, overlapping rambut/tas, anticipation+kinetic chain kerja
  const sway=walk?Math.sin(ph)*(side?.7:1.5):0,lean=walk&&side?m*1.6:work?(f===WORK?-m*.8:m*1.4):0,lag=walk?Math.sin(ph-.85)*1.6:0,cx=32+lean;
  const bones:V[][]=[];
  c.save();c.scale(1.5,1.5);soft(c,35,77,15,4);c.lineCap='round';c.lineJoin='round';
  const limb=(x:number,y:number,x2:number,y2:number,col:string,w:number)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
  const chain=(a:V,j:V,e:V,col:string,w:number,w2:number)=>{limb(a[0],a[1],j[0],j[1],'#2a160c',w+1.4);limb(j[0],j[1],e[0],e[1],'#2a160c',w2+1.4);limb(a[0],a[1],j[0],j[1],col,w);limb(j[0],j[1],e[0],e[1],col,w2);bones.push([a,j,e])};
  const hipY=54+bob,shY=37+bob;
  const leg=(s:number)=>{
    const p=ph+(s>0?0:Math.PI),u=((p/(Math.PI*2))%1+1)%1,swing=u<.5,q=swing?u*2:(u-.5)*2;
    const stride=swing?-10+20*(q*q*(3-2*q)):10-20*q,lift=walk&&swing?Math.sin(q*Math.PI)*6.5:0;
    const hip:V=[cx+sway+s*(side?1:4.5),hipY],foot:V=side?[cx+m*(walk?stride:0)+(walk?0:s*1.5),73-lift]:[32+sway*.6+s*5,73-lift*.8+(walk?(stride/10)*(back?-1.6:1.6):0)];
    // lutut selalu maju (samping) atau sedikit keluar (depan)
    const[k,e]=ik(hip,foot,10.5,10.5,(side?-m:(s>0?-1:1)) as 1|-1);
    const kx:V=side?k:[hip[0]+(k[0]-hip[0])*.3,k[1]];
    chain(hip,kx,e,pants,7.4,6.2);
    c.fillStyle='#3a2a20';c.beginPath();c.ellipse(e[0]+(side?m*2.4:0),e[1]+2.6,side?6:4.6,3.4,0,0,7);c.fill();limb(e[0]-2+(side?m*2:0),e[1]+1.6,e[0]+2+(side?m*2:0),e[1]+1.6,'#8a6a52',.8);
  };
  const arm=(s:number)=>{
    const p=ph+(s>0?Math.PI:0),sh:V=[cx-sway+s*(side?1:10),shY+3];
    let hand:V=side?[cx+m*(walk?Math.sin(p)*10:1)+(walk?0:s),shY+18-(walk?Math.abs(Math.sin(p))*3:0)]:[cx-sway+s*13,shY+19-(walk?Math.sin(p)*4:0)];
    if(work)hand=f===WORK?[cx-(side?m*5:s*3),shY+8]:[cx+(side?m*15:s*8),shY+13];
    const[el,h]=ik(sh,hand,9,9,(side?m:(s>0?-1:1)) as 1|-1);
    chain(sh,el,h,skin,4.6,4);limb(sh[0],sh[1],(sh[0]+el[0])/2,(sh[1]+el[1])/2,shirt,6.6);
    c.fillStyle=skin;c.beginPath();c.arc(h[0],h[1],2.7,0,7);c.fill();
  };
  const bag=hat==='anak',bx=cx-lag-(side?m*11:0);
  if(hat==='caping'&&!back){c.fillStyle='#9c6f34';c.beginPath();c.roundRect(32-(side?m*11:7)-7,shY+1,15,19,6);c.fill();for(const y of[6,11,15])limb(27-(side?m*11:5),shY+y,37-(side?m*11:5),shY+y,'#e0b56a',1)}
  if(bag&&!back){c.fillStyle='#b8332c';c.beginPath();c.roundRect(bx-(side?5:11),shY+2,side?10:22,17,5);c.fill()}
  if(side){leg(-m);arm(-m)}else{leg(-1);leg(1)}
  const w=side?14:21;
  c.fillStyle='#2a160c';c.beginPath();c.roundRect(cx-sway/2-w/2-.7,shY-.7,w+1.4,20.4,8);c.fill();
  c.fillStyle=shirt;c.beginPath();c.roundRect(cx-sway/2-w/2,shY,w,19,7);c.fill();
  c.fillStyle=grad(c,shY,shY+19,'#ffffff38','#00000050');c.fill();
  if(side)leg(m);
  limb(cx+sway-w/2+2,hipY,cx+sway+w/2-2,hipY,'#3a2a20',2.6);
  if(!back&&!side){limb(28,shY+1,32,shY+5,'#ffffffaa',1.4);limb(36,shY+1,32,shY+5,'#ffffffaa',1.4);for(const y of[8,12,16]){c.fillStyle='#00000040';c.fillRect(31.5,shY+y,1.2,1.2)}}
  limb(32-w/2+3,shY+9,32-w/2+5,shY+15,'#00000022',1.1);limb(32+w/2-3,shY+8,32+w/2-5,shY+15,'#00000022',1.1);
  if(hat==='hijab'){limb(23,shY+2,42,shY+17,'#5b3b22',1.8);c.fillStyle='#8a5a30';c.beginPath();c.ellipse(43,shY+19,5.5,6.5,0,0,7);c.fill()}
  if(bag&&!back)for(const s of side?[m]:[-1,1])limb(32+s*4,shY+1,32+s*5,shY+13,'#7d1f1a',2);
  if(side)arm(m);else{arm(-1);arm(1)}
  if(bag&&back){c.fillStyle='#b8332c';c.beginPath();c.roundRect(22,shY+2,20,17,5);c.fill();limb(25,shY+10,39,shY+10,'#7d1f1a',1.4)}
  if(hat==='caping'&&back){c.fillStyle='#9c6f34';c.beginPath();c.roundRect(24,shY+2,16,19,6);c.fill();for(const y of[7,12,16])limb(26,shY+y,38,shY+y,'#e0b56a',1)}
  // kepala
  const hy=22+bob,hx=32+(cx-32)*.35-sway*.25+lag*.2,ell=(x:number,y:number,rx:number,ry:number,col:string)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
  ell(hx+(side?m*.5:0),shY-1,3.6,4,skin2);
  ell(hx,hy,12,13,'#2a160c');ell(hx,hy,11.3,12.3,skin);
  if(!back)for(const s of side?[-m]:[-1,1]){ell(32+s*(side?2:11.4),hy+2,2.4,3,skin);ell(32+s*(side?2:11.4),hy+2,1,1.5,skin2)}
  const hair='#23150f';
  if(back)ell(32,hy-1,12.4,12.6,hair);
  else{
    c.fillStyle=hair;c.beginPath();
    if(side){c.ellipse(32-m*2.5,hy-5,11.5,8.5,0,0,7);c.fill();ell(32-m*7,hy+1,5.5,8,hair)}
    else{c.moveTo(20.5,hy+1);c.quadraticCurveTo(19,hy-15,32,hy-14.5);c.quadraticCurveTo(46,hy-15,43.5,hy+1);c.lineTo(41,hy-5);c.quadraticCurveTo(34,hy-3,31,hy-8);c.quadraticCurveTo(28,hy-4,23,hy-5);c.closePath();c.fill()}
    const eyes=side?[32+m*6.5]:[27.2,36.8];
    for(const x of eyes){
      if(blink)limb(x-2.2,hy+1.6,x+2.2,hy+1.6,'#3a2010',1.3);
      else{ell(x,hy+1.2,2.3,2.7,'#fff');ell(x+(side?m*.7:0),hy+1.6,1.6,2.1,'#24130a');ell(x+(side?m*.7:0)-.6,hy+.7,.6,.7,'#fff')}
      limb(x-2.6,hy-2.6,x+2.6,hy-3+(work?1.2:0),'#2a170c',1.2)}
    for(const x of side?[32+m*4]:[24.5,39.5]){c.globalAlpha=.4;ell(x,hy+6,2.6,1.7,'#e0705a');c.globalAlpha=1}
    if(side)limb(32+m*10.6,hy+1,32+m*12.2,hy+4.5,skin2,1.6);else limb(32,hy+3,31.4,hy+5,skin2,1.2);
    if(work){ell(32+(side?m*6.5:0),hy+8,2,1.6,'#6a2a1c')}else{c.strokeStyle='#7a3b28';c.lineWidth=1.2;c.beginPath();c.arc(32+(side?m*6.5:0),hy+6.2,2.6,.45,2.7);c.stroke()}
  }
  if(!hat&&style){c.fillStyle=hair;
    if(style===1){c.beginPath();c.moveTo(24,hy-10);c.quadraticCurveTo(30,hy-27,45,hy-17);c.quadraticCurveTo(37,hy-17,40,hy-10);c.closePath();c.fill()}
    if(style===2)for(const q of side?[-m]:[-1,1]){c.beginPath();c.ellipse(32+q*(side?8:11.5),hy+7,4.5,13,0,0,7);c.fill()}
    if(style===2&&back){c.beginPath();c.roundRect(20,hy-2,24,22,9);c.fill()}
    if(style===3){const x=side?32-m*14:back?32:45;c.beginPath();c.ellipse(x,back?hy+9:hy+2,5,10,0,0,7);c.fill();limb(x-3,back?hy+1:hy-6,x+3,back?hy+1:hy-6,'#d9483a',2.4)}}
  if(!hat||hat==='anak')for(const d of[-6,-1,5])limb(32+d-(side?m*3:0),hy-13,32+d*1.3-(side?m*5:0),hy-7,'#5a3f2e',1.2);
  if(hat==='caping'){poly(c,[11,hy-4,32,hy-21,53,hy-4],grad(c,hy-21,hy-4,'#f0d58c','#a8823f'));for(const x of[18,25,32,39,46])limb(32,hy-19,x,hy-5,'#8a6a3077',.9);limb(12,hy-4,52,hy-4,'#8a6a30',1.8)}
  if(hat==='hijab'){c.fillStyle=pants;c.beginPath();c.arc(32,hy-1,13.6,Math.PI*.9,Math.PI*2.1);c.lineTo(45,shY+8);c.quadraticCurveTo(32,shY+1,19,shY+8);c.closePath();
    // lubang wajah: tanpa ini kerudung menutupi seluruh muka
    if(!back){const fx=32+(side?m*4.5:0),rx=side?7:9.4;c.moveTo(fx+rx,hy+1.5);c.ellipse(fx,hy+1.5,rx,10.2,0,0,7)}
    c.fill('evenodd');if(back)ell(32,hy+5,13.6,15,pants);limb(22,hy-7,42,hy-7,'#ffffff30',1.5)}
  if(hat==='polisi'||hat==='anak'){ell(32,hy-10,13,6.5,hat==='anak'?'#b8332c':'#27406b');ell(32+(side?m*4:0),hy-6.5,side?12:13.5,2.3,'#1b2030');if(hat==='polisi'&&!back)ell(32+(side?m*5:0),hy-10,2.3,2.3,'#f0c64a')}
  if(hat==='kakek'){ell(32,hy-10,11,6,'#e8e4da');limb(52,shY+9,54,75,'#6b4a2a',2.8);if(!back)ell(32+(side?m*6:0),hy+10,side?5:7,4.5,'#e8e4da')}
  c.restore();
  lit(c);
  if(debugRig){c.save();c.scale(1.5,1.5);c.strokeStyle='#00ffd0';c.fillStyle='#ff2f6d';c.lineWidth=.8;for(const b of bones){c.beginPath();b.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();for(const[x,y]of b){c.beginPath();c.arc(x,y,1.3,0,7);c.fill()}}c.restore()}
}

/** Pose duduk di bangku saung: paha mendatar, betis turun, tangan di lutut. Kanvas sama 96x126, figur lebih rendah dari berdiri. */
export function heroSit(c:C,shirt:string,pants:string,style=0,blink=false){
  const skin='#c98a5e',skin2='#a96d46',hair='#23150f',bob=blink?0:.6;
  c.save();c.scale(1.5,1.5);soft(c,32,79,17,4);c.lineCap='round';c.lineJoin='round';
  const limb=(x:number,y:number,x2:number,y2:number,col:string,w:number)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()};
  const chain=(a:V,j:V,e:V,col:string,w:number,w2:number)=>{limb(a[0],a[1],j[0],j[1],'#2a160c',w+1.4);limb(j[0],j[1],e[0],e[1],'#2a160c',w2+1.4);limb(a[0],a[1],j[0],j[1],col,w);limb(j[0],j[1],e[0],e[1],col,w2)};
  const hipY=58,shY=41+bob,hy=26+bob;
  // kaki duduk: pinggul -> lutut maju -> betis turun ke lantai saung
  for(const s of[-1,1]){
    const hip:V=[32+s*5,hipY],knee:V=[32+s*9,hipY+3],foot:V=[32+s*9,76];
    chain(hip,knee,foot,pants,8,6.4);
    c.fillStyle='#3a2a20';c.beginPath();c.ellipse(foot[0],foot[1]+2.4,5,3.2,0,0,7);c.fill();
  }
  // badan condong santai
  c.fillStyle='#2a160c';c.beginPath();c.roundRect(20.8,shY-.7,22.4,21,8);c.fill();
  c.fillStyle=shirt;c.beginPath();c.roundRect(21.5,shY,21,20,7);c.fill();
  c.fillStyle=grad(c,shY,shY+20,'#ffffff38','#00000050');c.fill();
  limb(24,hipY+1,40,hipY+1,'#3a2a20',2.6);
  limb(28,shY+1,32,shY+5,'#ffffffaa',1.4);limb(36,shY+1,32,shY+5,'#ffffffaa',1.4);
  // lengan: bahu -> siku -> tangan bertumpu di lutut
  for(const s of[-1,1]){
    const sh:V=[32+s*10,shY+3],el:V=[32+s*14,shY+13],hand:V=[32+s*9,hipY+2];
    chain(sh,el,hand,skin,4.6,4);
    limb(sh[0],sh[1],(sh[0]+el[0])/2,(sh[1]+el[1])/2,shirt,6.6);
    c.fillStyle=skin;c.beginPath();c.arc(hand[0],hand[1],2.8,0,7);c.fill();
  }
  // kepala
  const ell=(x:number,y:number,rx:number,ry:number,col:string)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
  ell(32,shY-1,3.6,4,skin2);
  ell(32,hy,12,13,'#2a160c');ell(32,hy,11.3,12.3,skin);
  for(const s of[-1,1]){ell(32+s*11.4,hy+2,2.4,3,skin);ell(32+s*11.4,hy+2,1,1.5,skin2)}
  c.fillStyle=hair;c.beginPath();c.moveTo(20.5,hy+1);c.quadraticCurveTo(19,hy-15,32,hy-14.5);c.quadraticCurveTo(46,hy-15,43.5,hy+1);c.lineTo(41,hy-5);c.quadraticCurveTo(34,hy-3,31,hy-8);c.quadraticCurveTo(28,hy-4,23,hy-5);c.closePath();c.fill();
  for(const x of[27.2,36.8]){
    if(blink)limb(x-2.2,hy+1.6,x+2.2,hy+1.6,'#3a2010',1.3);
    else{ell(x,hy+1.2,2.3,2.7,'#fff');ell(x,hy+1.6,1.6,2.1,'#24130a');ell(x-.6,hy+.7,.6,.7,'#fff')}
    limb(x-2.6,hy-2.6,x+2.6,hy-3,'#2a170c',1.2)}
  for(const x of[24.5,39.5]){c.globalAlpha=.4;ell(x,hy+6,2.6,1.7,'#e0705a');c.globalAlpha=1}
  limb(32,hy+3,31.4,hy+5,skin2,1.2);
  c.strokeStyle='#7a3b28';c.lineWidth=1.2;c.beginPath();c.arc(32,hy+6.2,2.6,.45,2.7);c.stroke();
  if(style===1){c.fillStyle=hair;c.beginPath();c.moveTo(24,hy-10);c.quadraticCurveTo(30,hy-27,45,hy-17);c.quadraticCurveTo(37,hy-17,40,hy-10);c.closePath();c.fill()}
  if(style===2)for(const q of[-1,1]){c.fillStyle=hair;c.beginPath();c.ellipse(32+q*11.5,hy+7,4.5,13,0,0,7);c.fill()}
  if(style===3){c.fillStyle=hair;c.beginPath();c.ellipse(45,hy+2,5,10,0,0,7);c.fill();limb(42,hy-6,48,hy-6,'#d9483a',2.4)}
  c.restore();
  lit(c);
}
