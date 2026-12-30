import Phaser from 'phaser';
import {loadSave,newSave,storeSettings,loadSettings} from './save';
import {unlock} from './audio';
const landscape=()=>{if(!matchMedia('(pointer:coarse)').matches)return;void document.documentElement.requestFullscreen?.().then(()=>(screen.orientation as unknown as {lock?:(o:string)=>Promise<void>}).lock?.('landscape')).catch(()=>{})};
export class Menu extends Phaser.Scene{
  constructor(){super('menu')}
  create(){this.main()}
  private show(html:string){const ui=document.getElementById('ui')!;ui.innerHTML=`<div class="panel">${html}</div>`;return <T extends HTMLElement>(id:string)=>ui.querySelector<T>('#'+id)!}
  private main(){
    const saved=loadSave();
    const q=this.show(`<div class="logo"><h1>KAMPUNG LIFE</h1><small>Simulasi Kehidupan Desa Indonesia</small></div><p>Desa Sukamaju · FANTA</p><button class="btn" id="n">Permainan Baru</button><button class="btn" id="c" ${saved?'':'disabled'}>Lanjutkan</button><button class="btn" id="s">Pengaturan</button>`);
    q('n').onclick=()=>this.creator(!!saved);
    q('c').onclick=()=>{unlock();landscape();this.scene.start('game',loadSave()!)};
    q('s').onclick=()=>this.settings();
  }
  private creator(overwrite:boolean){
    const opt=(l:[string,string][])=>l.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
    const q=this.show(`<h2>Warga Baru</h2>${overwrite?'<p>Simpanan lama akan ditimpa.</p>':''}Nama<input id="name" maxlength="14" value="Budi">Baju<select id="shirt">${opt([['#f4f1e8','Putih'],['#b8433a','Merah bata'],['#2f6f8f','Biru laut'],['#d9a13b','Kunyit'],['#4f7d46','Hijau daun']])}</select>Celana<select id="pants">${opt([['#2d3a55','Biru tua'],['#4a3527','Cokelat'],['#2b2b2b','Hitam']])}</select><button class="btn" id="go">Mulai</button><button class="btn" id="back">Kembali</button>`);
    q('go').onclick=()=>{unlock();landscape();const v=(id:string)=>q<HTMLInputElement>(id).value;this.scene.start('game',newSave(v('name').trim()||'Budi',v('shirt'),v('pants')))};
    q('back').onclick=()=>this.main();
  }
  private settings(){
    const c=loadSettings();
    const q=this.show(`<h2>Pengaturan</h2><button class="btn" id="p">Partikel: ${c.particles?'Nyala':'Mati'}</button><button class="btn" id="a">Suara: ${c.sound?'Nyala':'Mati'}</button><button class="btn" id="z">Kamera: ${c.zoom>1?'Dekat':'Normal'}</button><button class="btn" id="back">Kembali</button>`);
    const set=(p:Partial<typeof c>)=>{storeSettings({...c,...p});this.settings()};
    q('p').onclick=()=>set({particles:!c.particles});q('a').onclick=()=>set({sound:!c.sound});q('z').onclick=()=>set({zoom:c.zoom>1?1:1.25});
    q('back').onclick=()=>this.main();
  }
}
