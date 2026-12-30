import type {Rect} from './world';
import {roads} from './ground';
export type P=[number,number];
const C=20;
/** Pencarian jalur A* di atas grid tabrakan. Jalan desa lebih murah sehingga NPC mengutamakannya. */
export class Nav{
  private cols:number;private rows:number;private cost:Float32Array;private cache=new Map<string,P[]>();
  constructor(solids:Rect[],W:number,H:number){
    this.cols=Math.ceil(W/C);this.rows=Math.ceil(H/C);this.cost=new Float32Array(this.cols*this.rows);
    for(let j=0;j<this.rows;j++)for(let i=0;i<this.cols;i++){const x=i*C+C/2,y=j*C+C/2;
      this.cost[j*this.cols+i]=roads.some(([x1,y1,x2,y2,w])=>{const dx=x2-x1,dy=y2-y1,t=Math.max(0,Math.min(1,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-x1-t*dx,y-y1-t*dy)<w/2})?1:2.2}
    const mark=(x0:number,y0:number,x1:number,y1:number)=>{for(let j=Math.max(0,Math.ceil((y0-C/2)/C));j<this.rows&&j*C+C/2<y1;j++)for(let i=Math.max(0,Math.ceil((x0-C/2)/C));i<this.cols&&i*C+C/2<x1;i++)this.cost[j*this.cols+i]=0};
    for(const r of solids)mark(r.x-14,r.y-6,r.x+r.w+14,r.y+r.h+12);
    mark(0,0,W,30);mark(0,H-16,W,H);mark(0,0,20,H);mark(W-20,0,W,H);
  }
  private id(x:number,y:number){return Math.max(0,Math.min(this.rows-1,Math.floor(y/C)))*this.cols+Math.max(0,Math.min(this.cols-1,Math.floor(x/C)))}
  private pt(n:number):P{return[(n%this.cols)*C+C/2,Math.floor(n/this.cols)*C+C/2]}
  free(x:number,y:number){return this.cost[this.id(x,y)]>0}
  /** Titik bebas terdekat. */
  snap([x,y]:P):P{
    if(this.free(x,y))return[x,y];
    for(let r=C;r<600;r+=C)for(let a=0;a<6.28;a+=C/r){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(this.free(px,py))return this.pt(this.id(px,py))}
    return[x,y];
  }
  private clear(a:P,b:P){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6),road=this.cost[this.id(...a)];
    for(let k=1;k<=n;k++){const c=this.cost[this.id(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n)];if(!c||c>road)return false}
    return true;
  }
  path(from:P,to:P):P[]{
    const a=this.snap(from),b=this.snap(to),s=this.id(...a),t=this.id(...b),key=s+':'+t,hit=this.cache.get(key);
    if(hit)return hit.slice();
    const {cols,rows,cost}=this,g=new Float32Array(cost.length).fill(Infinity),prev=new Int32Array(cost.length).fill(-1),done=new Uint8Array(cost.length);
    const heap:number[]=[],f:number[]=[];
    const push=(n:number,v:number)=>{let i=heap.length;heap.push(n);f.push(v);while(i){const p=(i-1)>>1;if(f[p]<=v)break;heap[i]=heap[p];f[i]=f[p];i=p}heap[i]=n;f[i]=v};
    const pop=()=>{const top=heap[0],n=heap.pop()!,v=f.pop()!;if(heap.length){let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&f[c+1]<f[c])c++;if(f[c]>=v)break;heap[i]=heap[c];f[i]=f[c];i=c}heap[i]=n;f[i]=v}return top};
    const tx=t%cols,ty=Math.floor(t/cols);g[s]=0;push(s,0);
    while(heap.length){
      const u=pop();if(u===t)break;if(done[u])continue;done[u]=1;const ux=u%cols,uy=Math.floor(u/cols);
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){
        const x=ux+dx,y=uy+dy;if(!(dx||dy)||x<0||y<0||x>=cols||y>=rows)continue;
        const v=y*cols+x;if(!cost[v]||done[v]||dx&&dy&&(!cost[uy*cols+x]||!cost[y*cols+ux]))continue;
        const d=g[u]+(dx&&dy?1.414:1)*cost[v];
        if(d<g[v]){g[v]=d;prev[v]=u;const hx=Math.abs(x-tx),hy=Math.abs(y-ty);push(v,d+Math.max(hx,hy)+.414*Math.min(hx,hy))}
      }
    }
    if(s!==t&&prev[t]<0)return[]; // tidak terjangkau: diam di tempat daripada menembus
    const raw:P[]=[];for(let u=t;u!==s&&u>=0;u=prev[u])raw.unshift(this.pt(u));
    const out:P[]=[];let cur=this.pt(s);
    for(let i=0;i<raw.length;){let j=Math.min(raw.length-1,i+12);while(j>i&&!this.clear(cur,raw[j]))j--;out.push(cur=raw[j]);i=j+1}
    if(this.cache.size>400)this.cache.clear();
    this.cache.set(key,out);return out.slice();
  }
}
