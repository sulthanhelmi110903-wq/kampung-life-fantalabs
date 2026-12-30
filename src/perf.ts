import Phaser from 'phaser';
import {DPR} from './hd';
export const res=DPR;
/** Ukuran kanvas mengikuti layar. */
export function adaptive(game:Phaser.Game){
  addEventListener('resize',()=>game.scale.resize(Math.round(innerWidth*res),Math.round(innerHeight*res)));
}
