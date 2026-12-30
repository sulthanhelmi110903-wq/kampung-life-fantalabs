import Phaser from 'phaser';
import './style.css';
import {Menu} from './menu';
import {Game} from './game';
const game=new Phaser.Game({type:Phaser.CANVAS,parent:'game',backgroundColor:'#24331f',fps:{limit:60},scale:{mode:Phaser.Scale.RESIZE,width:'100%',height:'100%'},scene:[Menu,Game]});
game.events.once('ready',()=>document.getElementById('load')?.remove());
