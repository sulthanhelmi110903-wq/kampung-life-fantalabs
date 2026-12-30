import Phaser from 'phaser';
import type {Rect} from './world';
import type {Folk} from './npc';
/** Tampilan verifikasi, hanya lewat alamat ?debug=1: kotak tabrakan dan jalur NPC (tulang rig digambar di art.ts). */
export function debugView(sc:Phaser.Scene,solids:Rect[],folk:Folk){
  if(!location.search.includes('debug'))return;
  const g=sc.add.graphics().setDepth(6000);
  return()=>{
    g.clear();g.lineStyle(2,0xff2f6d,.9);for(const r of solids)g.strokeRect(r.x,r.y,r.w,r.h);
    g.lineStyle(2,0x00ffd0,.9);for(const n of folk.list){let x=n.x,y=n.y;for(const[a,b]of n.path){g.lineBetween(x,y,a,b);x=a;y=b}}
  };
}
