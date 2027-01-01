import {menuBg} from './menubg';
import Phaser from 'phaser';
import {loadSave,newSave} from './save';
import {unlock} from './audio';
import {settingsPanel} from './panel';
import {ico} from './icons';
const landscape=()=>{if(!matchMedia('(pointer:coarse)').matches)return;void document.documentElement.requestFullscreen?.().then(()=>(screen.orientation as unknown as {lock?:(o:string)=>Promise<void>}).lock?.('landscape')).catch(()=>{})};
// Tokoh + kucing SVG (tampilan awal referensi Sulthan), bukan emoji/aset luar.
const tokoh=`<svg width="190" height="170" viewBox="0 0 190 170" aria-hidden="true">
<ellipse cx="70" cy="162" rx="42" ry="7" fill="#00000033"/><ellipse cx="142" cy="162" rx="30" ry="6" fill="#00000033"/>
<path d="M52 96h13v58H52zM76 96h13v58H76z" fill="#2d4a7a"/><path d="M48 152h20v8H46zM73 152h20v8H71z" fill="#3a3a42"/>
<path d="M46 52c0-8 10-13 24-13s24 5 24 13l3 46H43z" fill="#f4f1e8"/><path d="M46 52l-9 26 12 4 5-18M94 52l9 26-12 4-5-18" fill="#f0c8a0"/>
<rect x="52" y="46" width="36" height="44" rx="9" fill="#2b2f3a"/><rect x="60" y="56" width="20" height="24" rx="5" fill="#3d4356"/>
<circle cx="70" cy="24" r="21" fill="#f0c8a0"/><path d="M49 22c0-14 9-21 21-21s21 7 21 21c0 4-2 7-4 8-1-9-6-13-17-13S53 21 52 30c-2-1-3-4-3-8z" fill="#23232b"/>
<g><path d="M118 158c-2-22 6-36 20-36s22 14 20 36z" fill="#e8862e"/><path d="M124 128l-4-14 12 7M152 128l4-14-12 7" fill="#e8862e"/>
<circle cx="138" cy="122" r="15" fill="#f0963a"/><path d="M126 112l-3-11 10 6M150 112l3-11-10 6" fill="#f0963a"/>
<path d="M158 152c14 2 20-6 17-18" fill="none" stroke="#e8862e" stroke-width="7" stroke-linecap="round"/>
<path d="M124 140h28M123 150h30" stroke="#c96a1e" stroke-width="4" stroke-linecap="round"/></g></svg>`;
export class Menu extends Phaser.Scene{
  constructor(){super('menu')}
  create(){this.events.once('shutdown',menuBg());this.main()}
  private show(html:string){const ui=document.getElementById('ui')!;ui.innerHTML=`<div class="panel">${html}</div>`;return <T extends HTMLElement>(id:string)=>ui.querySelector<T>('#'+id)!}
  private start(open=''){unlock();landscape();if(open)sessionStorage.setItem('kl.open',open);this.scene.start('game',loadSave()!)}
  private main(){
    const saved=loadSave();
    const ui=document.getElementById('ui')!;
    ui.innerHTML=`<div id="mainmenu">
      <div class="kiri">
        <div class="logo"><h1>KAMPUNG<br>LIFE</h1><small>Simulasi Kehidupan Desa Indonesia</small></div>
        <button class="btn mbtn utama" id="n">${ico('play',26)} ${saved?'Lanjutkan':'Mulai Game'}</button>
        ${saved?`<button class="btn mbtn" id="baru">${ico('leaf',24)} Permainan Baru</button>`:''}
        <button class="btn mbtn" id="mabar" ${saved?'':'disabled'}>${ico('mabar',24)} Mode Mabar</button>
        <button class="btn mbtn" id="kucing">${ico('paw',24)} Menu Kucing</button>
        <button class="btn mbtn" id="s">${ico('gear',24)} Pengaturan</button>
        <button class="btn mbtn" id="panduan">${ico('book',24)} Panduan</button>
        <button class="btn mbtn" id="keluar">${ico('exit',24)} Keluar</button>
      </div>
      <div class="versi"><span class="pill">${ico('sun',16)} Desa Sukamaju · FANTA · versi ${__VERSI__}</span></div>
      <div class="atas">
        <button class="btn" id="prestasi" ${saved?'':'disabled'}>${ico('trophy',24)}<span>Prestasi</span></button>
        <button class="btn" id="misi" ${saved?'':'disabled'}>${ico('calendar',24)}<span>Misi</span></button>
        <button class="btn" id="toko" ${saved?'':'disabled'}>${ico('usaha',24)}<span>Usaha</span></button>
        <button class="btn" id="set2">${ico('gear',24)}<span>Settings</span></button>
      </div>
      <div class="papan">DESA<br>SUKAMAJU</div>
      <div class="tokoh">${tokoh}</div>
      <div class="sambut">${ico('quest',16)} Selamat datang di Kampung Life!<br>Nikmati kehidupan desa yang penuh cerita :)</div>
      <div class="bawah">
        <button class="btn" id="event" ${saved?'':'disabled'}>${ico('gift',24)}<span>Event</span></button>
        <button class="btn" id="daily" ${saved?'':'disabled'}>${ico('calendar',24)}<span>Daily</span></button>
        <button class="btn" id="sosial" ${saved?'':'disabled'}>${ico('relasi',24)}<span>Sosial</span></button>
        <button class="btn" id="update2">${ico('globe',24)}<span>Update</span></button>
      </div>
    </div>`;
    const q=<T extends HTMLElement>(id:string)=>ui.querySelector<T>('#'+id)!;
    const baru=()=>{if(!saved)return this.creator(false);
      const c=this.show('<h2>Permainan Baru?</h2><p>Simpanan lama akan ditimpa dan tidak bisa kembali.</p><button class="btn" id="ya">Ya, mulai baru</button><button class="btn" id="tidak">Batal</button>');
      c('ya').onclick=()=>this.creator(true);c('tidak').onclick=()=>this.main()};
    q('n').onclick=()=>saved?this.start():baru();
    if(saved)q('baru').onclick=baru;
    q('mabar').onclick=()=>this.start('mabar');
    q('prestasi').onclick=()=>this.start('menu');
    q('misi').onclick=()=>this.start('jurnal');
    q('toko').onclick=()=>this.start('usaha');
    q('event').onclick=()=>this.start('harian');
    q('daily').onclick=()=>this.start('harian');
    q('sosial').onclick=()=>this.start('mabar');
    q('update2').onclick=()=>location.reload();
    q('s').onclick=()=>this.settings();q('set2').onclick=()=>this.settings();
    q('kucing').onclick=()=>{const pet=saved?(saved as unknown as {u4?:{pet?:{k:string;love:number}|null}}).u4?.pet:null;
      const c=this.show(`<h2>${ico('paw',24)} Menu Kucing</h2><p>${pet?`Peliharaanmu: <b>${pet.k}</b> · sayang ${pet.love}/100.<br>Di dalam game, dekati ${pet.k}mu lalu tekan tombol <b>${pet.k}</b> di kanan untuk memberi makan dan bermain.`:'Kamu belum punya peliharaan.<br>Adopsi kucing Rp30.000 atau anjing Rp45.000 di Peternakan, lalu ia mengikutimu dan bisa diberi makan, dipeluk, dan diajak bermain.'}</p><button class="btn" id="ok">Mengerti</button>`);
      c('ok').onclick=()=>this.main()};
    q('panduan').onclick=()=>{const c=this.show(`<h2>${ico('book',24)} Panduan</h2><p style="text-align:left">Joystick kiri bergerak, <b>Lari</b> berlari, <b>Aksi</b> berinteraksi sesuai tempat.<br>Cangkul, tanam, siram, panen di sawah. Mancing di sungai dan danau. Belanja di warung, toko, dan mal kota.<br>Bangun rumah dan usaha: warung, kos, kolam, pabrik, pemancingan. Tidur di rumah; saung untuk duduk istirahat dan neduh hujan.<br><b>Mabar</b>: buat/gabung room pakai kode, main realtime bareng teman.</p><button class="btn" id="ok">Mengerti</button>`);
      c('ok').onclick=()=>this.main()};
    q('keluar').onclick=()=>{const c=this.show('<h2>Keluar?</h2><p>Progres tersimpan otomatis di perangkat ini.</p><button class="btn" id="ya">Ya, keluar</button><button class="btn" id="tidak">Batal</button>');
      c('ya').onclick=()=>{window.close();c('ya').textContent='Tutup tab/aplikasi untuk keluar'};
      c('tidak').onclick=()=>this.main()};
  }
  private creator(overwrite:boolean){
    const opt=(l:[string,string][])=>l.map(([v,n])=>`<option value="${v}">${n}</option>`).join('');
    const q=this.show(`<h2>Warga Baru</h2>${overwrite?'<p>Simpanan lama akan ditimpa.</p>':''}<div class="creator-grid"><label>Nama<input id="name" maxlength="16" value="Budi"></label><label>Baju<select id="shirt">${opt([['#f4f1e8','Putih'],['#b8433a','Merah bata'],['#2f6f8f','Biru laut'],['#d9a13b','Kunyit'],['#4f7d46','Hijau daun']])}</select></label><label>Celana<select id="pants">${opt([['#2d3a55','Biru tua'],['#4a3527','Cokelat'],['#2b2b2b','Hitam']])}</select></label></div><button class="btn" id="go">Mulai</button><button class="btn" id="back">Kembali</button>`);
    q('go').onclick=()=>{unlock();landscape();const v=(id:string)=>q<HTMLInputElement>(id).value;this.scene.start('game',newSave(v('name').trim()||'Budi',v('shirt'),v('pants')))};
    q('back').onclick=()=>this.main();
  }
  private settings(){unlock();this.show('');settingsPanel(document.querySelector<HTMLElement>('#ui .panel')!,()=>this.main())}
}
