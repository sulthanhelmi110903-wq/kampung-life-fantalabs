import {dab} from './art';
import {roads} from './ground';
import {paddies} from './water';
type C=CanvasRenderingContext2D;
/** Dekorasi datar padat, dipanggang sekali ke tanah: tidak menambah objek atau biaya per frame.
 *  Memakai pengacak sendiri agar posisi pohon dan tabrakan lama tidak bergeser. */
export function dress(c:C,W:number,H:number,riverX:(y:number)=>number,keep:[number,number,number,number][]){
  let s=92821;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const roadGap=(x:number,y:number)=>Math.min(...roads.map(([a,b,d,e,w])=>{const vx=d-a,vy=e-b,k=Math.max(0,Math.min(1,((x-a)*vx+(y-b)*vy)/(vx*vx+vy*vy)));return Math.hypot(x-a-vx*k,y-b-vy*k)-w/2}));
  const free=(x:number,y:number)=>x>8&&x<W-8&&y>130&&y<H-8&&Math.abs(x-riverX(y))>146
    &&!keep.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h)&&!paddies.some(([a,b])=>x>a-16&&x<a+256&&y>b-16&&y<b+208)
    &&!(x>2680&&x<3320&&y>1100&&y<1735)&&!(x>2140&&x<2530&&y>190&&y<760)&&!(x>100&&x<660&&y>2060&&y<2420);
  const bloom=(x:number,y:number,col:string)=>{for(let p=0;p<5;p++)dab(c,x+Math.cos(p*1.256)*3,y+Math.sin(p*1.256)*2.4,2.6,2.1,col);dab(c,x,y,1.6,1.4,'#f4b400')};
  const item=(x:number,y:number,k:number)=>{
    if(k<3){dab(c,x+3,y+5,14,6,'#1c3208',.22);const col=['#fff7e0','#ff8fa3','#ffd23f','#b9a2ff','#ff7a45'][Math.floor(r()*5)];for(let j=0;j<4;j++){const a=x+(r()-.5)*22,b=y+(r()-.5)*13;dab(c,a-3,b+3,5,2.4,'#3f7a2a');bloom(a,b,col)}}
    else if(k<5){for(let j=0;j<5;j++){const a=x+(r()-.5)*24,b=y+(r()-.5)*14,z=2+r()*3.5;dab(c,a+1,b+2,z,z*.7,'#241a0c',.3);dab(c,a,b,z,z*.72,'#a89e86');dab(c,a-1,b-1,z*.45,z*.3,'#e4dcc2')}}
    else if(k<7){for(let j=0;j<7;j++){const a=x+(r()-.5)*30,b=y+(r()-.5)*18;c.save();c.translate(a,b);c.rotate(r()*6.28);dab(c,0,0,5.5,2.4,['#c8952e','#9a6a24','#d8b445','#7d8f2a'][j%4],.9);c.restore()}}
    else if(k<8){for(let j=0;j<3;j++){const a=x+j*7-7,b=y+r()*5;dab(c,a+1,b+5,5,2,'#1c3208',.3);dab(c,a,b+2,1.8,4,'#f2e6cc');dab(c,a,b-2,5,3.4,j%2?'#c0442c':'#d8a25a');dab(c,a-1.5,b-3,1.2,1,'#fff4e0')}}
    else{dab(c,x+2,y+4,16,6,'#1c3208',.2);for(let j=0;j<14;j++){const a=x+(r()-.5)*28,b=y+(r()-.5)*13;for(let p=0;p<3;p++)dab(c,a+Math.cos(p*2.09)*3,b+Math.sin(p*2.09)*2.4,3,2.4,j%2?'#4f8f2c':'#86bd42')}}
  };
  for(let n=0,i=0;i<11000&&n<1850;i++){const x=r()*W,y=r()*H;if(!free(x,y)||roadGap(x,y)<16)continue;item(x,y,Math.floor(r()*10));n++}
  // lapisan material akhir seluruh map: butiran tanah/rumput, bercak kering, bayangan awan lembut
  for(let i=0;i<9000;i++){const x=r()*W,y=r()*H;dab(c,x,y,1+r()*3,.7+r()*1.8,i%3?'#fff3c8':'#1d3008',.07)}
  for(let i=0;i<260;i++){const x=r()*W,y=r()*H;if(free(x,y))dab(c,x,y,18+r()*42,8+r()*16,i%4?'#c9c653':'#4a6a26',.08)}
  for(let i=0;i<46;i++){const x=r()*W,y=r()*H;dab(c,x,y,120+r()*180,36+r()*50,'#203a10',.05)}
  // tepi jalan: batu dan bunga berderet tidak rata
  for(const[a,b,d,e,w]of roads){const L=Math.hypot(d-a,e-b),ux=(d-a)/L,uy=(e-b)/L;
    for(let q=10;q<L;q+=34)for(const side of[-1,1]){if(r()<.4)continue;const x=a+ux*q-uy*side*(w/2+16+r()*10),y=b+uy*q+ux*side*(w/2+16+r()*10);
      if(free(x,y)&&roadGap(x,y)>6)item(x,y,[0,3,3,8,5][Math.floor(r()*5)])}}
}
