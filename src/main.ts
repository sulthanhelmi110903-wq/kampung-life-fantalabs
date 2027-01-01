import Phaser from 'phaser';
import './style.css';
import './premium.css';
import './refui.css';
import {Menu} from './menu';
import {Game} from './game';
import {DPR} from './hd';
import {loadSettings} from './save';
import {adaptive} from './perf';
import {offline} from './pwa';
const size=()=>[Math.round(innerWidth*DPR),Math.round(innerHeight*DPR)] as const;
const [width,height]=size();
// 1.29: Canvas default (terbukti di HP Sulthan); WebGL hanya bila dipilih sendiri di Pengaturan
const pilihWebGL=(()=>{try{return localStorage.getItem('kl.gluser')==='webgl'}catch{return false}})();
const game=new Phaser.Game({type:pilihWebGL?Phaser.AUTO:Phaser.CANVAS,parent:'game',backgroundColor:'#24331f',fps:{limit:60},scale:{mode:Phaser.Scale.NONE,width,height,zoom:1/DPR},scene:[Menu,Game]});
adaptive(game);
game.events.once('ready',()=>document.getElementById('load')?.remove());
offline();
