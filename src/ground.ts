import {dab,brush,rnd,poly,grad} from './art';
type C=CanvasRenderingContext2D;
type Seg=[number,number,number,number,number];
export const roads:Seg[]=[[0,900,1800,900,132],[1800,900,3800,900,100],[1470,900,1470,2950,88],[560,1990,560,2950,96],[0,2950,3800,2950,140],[3000,900,3000,1070,90],[560,200,560,1990,104],[1470,300,1470,860,100],[250,550,1150,550,82],[0,1945,1780,1945,112],[0,3660,3800,3660,96],[415,2950,415,3660,80],[1405,2950,1405,3660,80],[3580,900,3580,3660,84],
 // distrik baru selatan: grid jalan perumahan/ruko tertata seperti perumahan
 ...[4100,4700,5300,5900,6500,7100].map(y=>[0,y,3800,y,110] as Seg),
 [415,3660,415,7350,96],[1015,3950,1015,7350,84],[1615,3950,1615,7350,84],
 [2380,3950,2380,7350,84],[2980,3950,2980,7350,84],[3580,3660,3580,7350,84]];

/** Jalur jalan lurus tertata ke tiap bangunan: jalan depan + cabang pintu,
 * menyambung jalan utama. [x1,y1,x2,y2,lebar] */
export const paths:Seg[]=[
 [190,2560,1470,2560,54],[340,2460,340,2560,46],[800,2460,800,2560,46],[1240,2460,1240,2560,46], // puskesmas/balai/bank
 [1470,2890,1900,2890,54],[1740,2820,1740,2890,46], // bengkel modif
 [1405,3340,2320,3340,54],[2150,3280,2150,3340,46],[2150,3340,2150,3660,46], // sekolah baru
 [340,2080,340,2240,46],[340,2140,560,2140,46], // hajatan ke lapangan/jalan
 [315,950,315,1030,46],[900,990,900,1080,44],[630,800,630,900,46], // homestay/ronda/masjid besar
 [2880,720,2880,900,46],[3200,420,3200,900,44],[3120,2950,3120,3120,46], // tambang/camping/pantai
 [240,340,240,470,44],[1300,380,1300,550,46],[1665,380,1665,550,46],[900,2180,900,2260,46],[1280,2180,1280,2260,46], // rumah/warung/toko/balai lama/bengkel
 [300,2770,300,2950,46],[1060,2720,1060,2950,54], // SD lama/terminal
 [820,340,820,470,42],[280,720,280,830,42],[970,720,970,830,42], // rumah warga utara
 ...[250,580,910,1240,1570,2280,2610,2940,3270,3600].map(x=>[x,3600,x,3660,42] as Seg), // Kampung Baru
 [3580,1600,3580,1700,42],
 [1490,690,1490,900,46],[570,2130,570,2140,46],[1420,2880,1420,2950,46], // cabang warung pasar/lapangan/terminal
 [1820,2620,1820,2950,44], // tower sinyal ke jalan utama
 [1460,2680,1610,2680,44],[1610,2680,1610,2950,44], // kos: jalur timur menghindari cabang terminal
 [1500,1080,1500,900,46],[1680,1620,1470,1620,44], // pabrik ke jalan utara, kolam ke jalan vertikal
 [3000,1870,3000,2950,48],[2730,1900,3000,1900,40],[3270,1900,3000,1900,40],[2850,1960,3000,1960,40],[3160,1960,3000,1960,40], // pemancingan + fasilitas ke jalan utama
 [2860,2735,2860,2950,48],[2860,2735,2495,2735,40], // Toko Serba Ada depan lahan samping warung ke jalan utama
 [2150,5600,2150,5900,44],[2150,6200,2150,6500,44], // sumur bor & gardu ke jalan grid selatan
 // jalur masuk tiap lot perumahan/ruko distrik baru (pintu ke jalan di selatan lot)
 ...[4400,5000,5600,6200,6800].flatMap(y=>[215,715,1315,2680,3280].map(x=>[x,y,x,y+300,44] as Seg))];
export function paintGround(c:C,W:number,H:number,riverX:(y:number)=>number,keep:[number,number,number,number][]){
  c.lineCap=c.lineJoin='round';
  brush(c,0,0,W,H,'#7fa335',['#a9c146','#5c8a2c','#c9c653','#6f9a32'],18500);
  for(let i=0;i<420;i++){const x=rnd()*W,y=rnd()*H,g=c.createRadialGradient(x,y,0,x,y,90);g.addColorStop(0,i%3?'#ffd95a38':'#2f5a2038');g.addColorStop(1,'#ffd95a00');c.fillStyle=g;c.fillRect(x-90,y-90,180,180)}
  const tuft=(x:number,y:number,col:string,h=9)=>{c.strokeStyle=col;c.lineWidth=1.8;c.beginPath();for(const d of[-6,-2,2,6]){c.moveTo(x,y);c.quadraticCurveTo(x+d*.3,y-h*.7,x+d,y-h-rnd()*4)}c.stroke()};
  for(let i=0;i<8600;i++)tuft(rnd()*W,rnd()*H,['#48722a','#bfd65a','#66932f','#d9d06a'][i%4]);
  for(let px=70;px<1700;px+=270)for(let py=1080;py<1700;py+=220){
    if(px<700&&px+240>420)continue;
    c.fillStyle='#7a5630';c.beginPath();c.roundRect(px-9,py-9,258,210,26);c.fill();
    c.fillStyle=grad(c,py,py+190,'#9ad3d0','#6f9a4a');c.beginPath();c.roundRect(px,py,240,192,20);c.fill();
    for(let i=0;i<16;i++)dab(c,px+20+rnd()*200,py+10+rnd()*170,14+rnd()*22,2.5,'#f2fcff',.5);
    for(let y=py+20;y<py+190;y+=18)for(let x=px+12;x<px+232;x+=12)tuft(x,y,rnd()>.5?'#cfe64a':'#7cb52c',11);
    for(let x=px;x<px+240;x+=14)tuft(x,py-2,'#5f8a2a')}
  for(let gy=200;gy<760;gy+=190){brush(c,2150,gy,370,130,'#82582f',['#a1733f','#5c3b1f'],160);
    for(let y=gy+14;y<gy+130;y+=26){c.fillStyle='#4a2f1899';c.fillRect(2150,y+6,370,5);for(let x=2165;x<2510;x+=26){dab(c,x,y,8,6,'#4f8a2f');dab(c,x-2,y-3,5,3,'#b5d94f')}}}
  brush(c,110,2070,540,340,'#6ba33a',['#8cc24b','#56892f'],500);c.strokeStyle='#f4f0e0';c.lineWidth=5;c.strokeRect(130,2090,500,300);c.strokeRect(378,2090,4,300);c.beginPath();c.arc(380,2240,55,0,7);c.stroke();
  const path=([x1,y1,x2,y2]:Seg)=>{const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,p:[number,number][]=[];
    for(let d=0;d<=L+1;d+=12){const o=Math.sin(d/150)*17+Math.sin(d/57)*5;p.push([x1+ux*d-uy*o,y1+uy*d+ux*o])}return p};
  const stroke=(p:[number,number][],w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
  const all=roads.map(s=>({p:path(s),w:s[4]}));
  for(const r of all)stroke(r.p,r.w+18,'#8d7a36');
  for(const r of all)stroke(r.p,r.w,'#b9823f');
  for(const r of all){stroke(r.p,r.w*.72,'#cf9a52');
    for(const[x,y]of r.p){
      for(let i=0;i<7;i++){const px=x+(rnd()-.5)*r.w*.8,py=y+(rnd()-.5)*r.w*.8;dab(c,px,py,6+rnd()*10,3+rnd()*5,['#e8bd75','#a06b34','#dba862'][i%3],.35)}
      const px=x+(rnd()-.5)*r.w*.9,py=y+(rnd()-.5)*r.w*.9,k=2+rnd()*3;dab(c,px+1,py+2,k,k*.7,'#6b4522');dab(c,px,py,k,k*.7,'#f0d9a8');
      for(const s of[-1,1])dab(c,x+s*r.w*.2,y+s*r.w*.2,5,4,'#7d5228',.3)}
    for(const[x,y]of r.p)for(const s of[-1,1]){const v=r.w===104||r.w===100&&y<880;tuft(x+(v?s*r.w/2:rnd()*10),y+(v?rnd()*10:s*r.w/2+4),rnd()>.5?'#5d8a28':'#a3bd3e',11)}}
  // jalur bangunan: lurus, tepi batu, tengah tanah terang, pijakan
  for(const[x1,y1,x2,y2,w]of paths){
    c.strokeStyle='#8d7a36';c.lineWidth=w+14;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.strokeStyle='#c49a58';c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    c.strokeStyle='#dcb878';c.lineWidth=w*.62;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/(L||1),uy=(y2-y1)/(L||1);
    for(let d=14;d<L;d+=30){const px=x1+ux*d,py=y1+uy*d;
      dab(c,px-uy*(w/2+2),py+ux*(w/2+2),5,4,'#9a8a72');dab(c,px+uy*(w/2+2),py-ux*(w/2+2),5,4,'#9a8a72');
      dab(c,px,py,9,5,'#e8cf9a',.8)}}
  const river=(w:number,col:string)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let y=-20;y<=H+20;y+=20)c.lineTo(riverX(y),y);c.stroke()};
  river(272,'#6f8a35');river(236,'#c3a468');river(208,'#63c2c0');river(160,'#349fb4');river(80,'#1f7798');
  for(let y=0;y<H;y+=4){c.strokeStyle=rnd()>.4?'#e6ffffaa':'#14577066';c.lineWidth=2;c.beginPath();c.arc(riverX(y)+(rnd()-.5)*180,y,6+rnd()*13,.5,2.6);c.stroke()}
  const rock=(x:number,y:number,r:number)=>{dab(c,x+3,y+4,r,r*.7,'#22300f',.35);dab(c,x,y,r,r*.72,'#948c76');dab(c,x-r*.25,y-r*.25,r*.55,r*.34,'#dcd3b6')};
  for(let y=0;y<H;y+=19)for(const s of[-1,1]){const x=riverX(y)+s*(108+rnd()*14);rock(x,y,5+rnd()*11);tuft(x+s*14,y+8,'#4f8a2a',16)}
  brush(c,1765,842,295,118,'#a06c38',['#cf9658','#5d3c20'],120);for(let x=1765;x<2060;x+=19){c.fillStyle='#4b2f19aa';c.fillRect(x,842,2.5,118)}
  for(const y of[832,956]){c.fillStyle='#6d4526';c.fillRect(1760,y,305,12);c.fillStyle='#e0ad6c';c.fillRect(1760,y,305,4);for(let x=1765;x<2065;x+=58){c.fillStyle='#4b2f19';c.fillRect(x,y-14,9,28)}}
  const free=(x:number,y:number)=>!keep.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h)&&Math.abs(x-riverX(y))>140&&!(x<1710&&y>1070&&y<1720&&!(x>420&&x<700))&&!(x>100&&x<660&&y>2060&&y<2420)&&!all.some(r=>r.p.some(([a,b])=>Math.abs(a-x)<r.w/2+14&&Math.abs(b-y)<r.w/2+14));
  for(let i=0;i<6400;i++){const x=rnd()*W,y=rnd()*H;if(!free(x,y))continue;const k=i%10;
    if(k<4){const col=['#fff8dc','#ffd23f','#ff7d72','#c99cf0'][k];for(let j=0;j<6;j++){const a=x+rnd()*22,b=y+rnd()*14;tuft(a,b+7,'#4d7a28',6);dab(c,a,b,3,3,col);dab(c,a,b,1,1,'#a85a10')}}
    else if(k<7){dab(c,x+6,y+8,22,9,'#1d3008',.3);for(let j=0;j<26;j++)dab(c,x+(rnd()-.5)*36,y-rnd()*16,8,5,['#376a24','#56902f','#8fbf3f'][Math.floor(j/9)])}
    else if(k<8){rock(x,y,6+rnd()*9);tuft(x-10,y+5,'#5d8a28')}
    else{dab(c,x+4,y+5,20,7,'#1d3008',.25);for(let j=0;j<7;j++){const a=-3.1+j*.52;c.save();c.translate(x,y);c.rotate(a);dab(c,17,0,19,6,j%2?'#3f8230':'#69ad3a');c.strokeStyle='#c4e678';c.lineWidth=1;c.beginPath();c.moveTo(2,0);c.lineTo(32,0);c.stroke();c.restore()}}}
  for(let i=0;i<150;i++){const x=rnd()*W,y=rnd()*H;for(let j=0;j<16;j++)dab(c,x+(rnd()-.5)*90,y+(rnd()-.5)*50,12+rnd()*12,7+rnd()*6,'#203a10',.1)}
  for(let i=0;i<76;i++){const x=i*46;poly(c,[x-80,110,x,10+rnd()*40,x+80,110],grad(c,10,110,i%2?'#4f7f4a':'#659252','#7fa335'))}
}
