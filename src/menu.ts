import {menuBg} from './menubg';
import Phaser from 'phaser';
import {loadSave,newSave} from './save';
import {unlock} from './audio';
import {settingsPanel} from './panel';
import {muatLalu} from './ui';
import {informasiHtml,pasangInformasi} from './informasi';
import {ico} from './icons';
const landscape=()=>{if(!matchMedia('(pointer:coarse)').matches)return;void document.documentElement.requestFullscreen?.().then(()=>(screen.orientation as unknown as {lock?:(o:string)=>Promise<void>}).lock?.('landscape')).catch(()=>{})};
export class Menu extends Phaser.Scene{
  constructor(){super('menu')}
  create(){this.events.once('shutdown',menuBg());this.main()}
  private show(html:string){const ui=document.getElementById('ui')!;ui.innerHTML=`<div class="panel">${html}</div>`;return <T extends HTMLElement>(id:string)=>ui.querySelector<T>('#'+id)!}
  private main(){
    const saved=loadSave();
    const q=this.show(`<div class="logo"><h1>KAMPUNG LIFE</h1><small>Simulasi Kehidupan Desa Indonesia</small></div><p class="menu-versi">Desa Sukamaju, versi ${__VERSI__}</p><button class="btn${saved?'':' utama'}" id="n">${ico('play',20)} Permainan Baru</button><button class="btn${saved?' utama':''}" id="c" ${saved?'':'disabled'}>${ico('play',20)} Lanjutkan</button><button class="btn" id="i">${ico('info',20)} Informasi</button><button class="btn" id="s">${ico('gear',20)} Pengaturan</button>`);
    q('n').onclick=()=>{if(!saved)return this.creator(false);const c=this.show('<h2>Permainan Baru?</h2><p>Simpanan lama akan ditimpa dan tidak bisa kembali.</p><button class="btn bahaya" id="ya">Ya, timpa simpanan</button><button class="btn tenang" id="tidak">Batal</button>');c('ya').onclick=()=>this.creator(true);c('tidak').onclick=()=>this.main()};
    q('c').onclick=()=>{unlock();landscape();const sv=loadSave()!;muatLalu('Memuat desa…',()=>this.scene.start('game',sv))};
    q('s').onclick=()=>this.settings();
    q('i').onclick=()=>this.informasi();
  }
  private informasi(){
    const ui=document.getElementById('ui')!;
    ui.innerHTML=`<div class="panel info-panel">${informasiHtml()}</div>`;
    pasangInformasi(ui,()=>this.main());
  }
  private creator(overwrite:boolean){
    const opt=(l:[string,string][])=>l.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
    const q=this.show(`<h2>Warga Baru</h2>${overwrite?'<p>Simpanan lama akan ditimpa.</p>':''}<div class="creator-grid"><label>Nama<input id="name" maxlength="16" value="Budi"></label><label>Baju<select id="shirt">${opt([['#f4f1e8','Putih'],['#b8433a','Merah bata'],['#2f6f8f','Biru laut'],['#d9a13b','Kunyit'],['#4f7d46','Hijau daun']])}</select></label><label>Celana<select id="pants">${opt([['#2d3a55','Biru tua'],['#4a3527','Cokelat'],['#2b2b2b','Hitam']])}</select></label></div><button class="btn utama" id="go">Mulai</button><button class="btn tenang" id="back">Kembali</button>`);
    q('go').onclick=()=>{unlock();landscape();const v=(id:string)=>q<HTMLInputElement>(id).value;const sv=newSave(v('name').trim()||'Budi',v('shirt'),v('pants'));muatLalu('Membuat desa…',()=>this.scene.start('game',sv))};
    q('back').onclick=()=>this.main();
  }
  private settings(){unlock();this.show('');settingsPanel(document.querySelector<HTMLElement>('#ui .panel')!,()=>this.main())}
}
