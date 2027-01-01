import {menuBg} from './menubg';
import Phaser from 'phaser';
import {loadSave,newSave} from './save';
import {unlock} from './audio';
import {settingsPanel} from './panel';
import {ico} from './icons';
const landscape=()=>{if(!matchMedia('(pointer:coarse)').matches)return;void document.documentElement.requestFullscreen?.().then(()=>(screen.orientation as unknown as {lock?:(o:string)=>Promise<void>}).lock?.('landscape')).catch(()=>{})};
// Tokoh + kucing SVG (tampilan awal referensi Sulthan), bukan emoji/aset luar.
const tokoh=`<svg width="230" height="205" viewBox="0 0 230 205" aria-hidden="true">
<defs><linearGradient id="tkSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7d3ac"/><stop offset="1" stop-color="#e0a878"/></linearGradient>
<linearGradient id="tkShirt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8d2c2"/></linearGradient>
<linearGradient id="tkCat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7a84a"/><stop offset="1" stop-color="#d96f1e"/></linearGradient></defs>
<ellipse cx="82" cy="196" rx="52" ry="8" fill="#00000038"/><ellipse cx="172" cy="196" rx="38" ry="7" fill="#00000038"/>
<!-- kaki + sepatu -->
<path d="M62 118h17l2 62H63zM88 118h17l4 62H90z" fill="#2d4a7a"/><path d="M62 118h17l1 62h-8l-4-58zM88 118h17l2 62h-8l-5-58z" fill="#3d5f96"/>
<path d="M58 178h28q8 2 6 10H54q-2-8 4-10M86 178h30q9 2 7 10H82q-2-8 4-10" fill="#3a3a42"/><path d="M54 186h38M82 186h41" stroke="#fff" stroke-width="3"/>
<!-- lengan -->
<path d="M54 66q-20 22-24 52l16 5q6-26 16-40z" fill="url(#tkSkin)"/><path d="M112 66q22 20 28 48l-16 7q-8-25-18-38z" fill="url(#tkSkin)"/>
<circle cx="38" cy="126" r="10" fill="url(#tkSkin)"/><circle cx="132" cy="124" r="10" fill="url(#tkSkin)"/>
<path d="M32 122q6 6 12 2M126 120q6 6 12 2" stroke="#c98a5a" stroke-width="2.4" fill="none"/>
<!-- badan kemeja + ransel -->
<path d="M52 62q0-14 31-14t31 14l5 62H47z" fill="url(#tkShirt)"/><path d="M83 48v76M52 74q14 8 31 2M114 74q-14 8-31 2" stroke="#b8b0a0" stroke-width="3" fill="none"/>
<path d="M68 50l15 14 15-14-6-8H74z" fill="#e8e2d2" stroke="#b8b0a0" stroke-width="2.4"/>
<circle cx="83" cy="82" r="3" fill="#8a93a8"/><circle cx="83" cy="96" r="3" fill="#8a93a8"/><circle cx="83" cy="110" r="3" fill="#8a93a8"/>
<rect x="92" y="86" width="20" height="18" rx="3" fill="#f0ead8" stroke="#b8b0a0" stroke-width="2.4"/><path d="M92 92h20" stroke="#b8b0a0" stroke-width="2.4"/>
<path d="M56 58q-8 34-2 62M110 58q8 34 2 62" stroke="#2b2f3a" stroke-width="11" fill="none"/><path d="M56 58q-8 34-2 62M110 58q8 34 2 62" stroke="#4a5064" stroke-width="4" fill="none"/>
<rect x="47" y="120" width="72" height="10" fill="#5a3a1e"/><rect x="76" y="121" width="15" height="8" rx="2" fill="#ffd23f"/>
<!-- kepala detail -->
<rect x="74" y="38" width="18" height="16" rx="6" fill="url(#tkSkin)"/>
<circle cx="57" cy="28" r="8" fill="url(#tkSkin)"/><circle cx="109" cy="28" r="8" fill="url(#tkSkin)"/>
<ellipse cx="83" cy="27" rx="27" ry="29" fill="url(#tkSkin)"/>
<path d="M55 26q-3-30 28-32 32 2 28 32-2 8-7 10-1-16-9-21-14-7-28-1-8 4-9 15-3-1-3-3" fill="#23232b"/>
<path d="M62 8q10-8 24-6M70 3q12-4 24 2" stroke="#4a4a58" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M64 26q6-4 12 0M90 26q6-4 12 0" stroke="#3a2a1e" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse cx="70" cy="33" rx="4.6" ry="5.6" fill="#fff"/><ellipse cx="96" cy="33" rx="4.6" ry="5.6" fill="#fff"/>
<circle cx="70" cy="34" r="3" fill="#2b1c12"/><circle cx="96" cy="34" r="3" fill="#2b1c12"/><circle cx="71.4" cy="32.4" r="1.1" fill="#fff"/><circle cx="97.4" cy="32.4" r="1.1" fill="#fff"/>
<path d="M83 36q3 6-1 9" stroke="#c98a5a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M72 49q11 9 22 0" stroke="#8a4a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<circle cx="62" cy="44" r="6" fill="#f0a08a" opacity=".55"/><circle cx="104" cy="44" r="6" fill="#f0a08a" opacity=".55"/>
<!-- kucing detail -->
<g><path d="M196 184q24 4 26-20" fill="none" stroke="#d96f1e" stroke-width="11" stroke-linecap="round"/><path d="M210 178q10-2 12-14" fill="none" stroke="#fff3e0" stroke-width="6" stroke-linecap="round"/>
<path d="M142 192q-4-44 14-66 12-14 30 0 18 22 14 66z" fill="url(#tkCat)"/>
<path d="M158 192q-2-34 13-52 15 18 13 52z" fill="#ffe8cc"/>
<path d="M146 150q12 6 24 1M144 168q14 7 28 1M196 150q-12 6-24 1M198 168q-14 7-28 1" stroke="#b85a14" stroke-width="5" fill="none" stroke-linecap="round"/>
<ellipse cx="158" cy="192" rx="15" ry="8" fill="#e8862e"/><ellipse cx="186" cy="192" rx="15" ry="8" fill="#e8862e"/>
<path d="M150 190v5M158 189v6M178 189v6M186 190v5" stroke="#b85a14" stroke-width="2.6"/>
<path d="M148 108l-8-28 26 14M194 108l8-28-26 14" fill="#e8862e"/><path d="M148 100l-4-16 15 8M194 100l4-16-15 8" fill="#ffb8c8"/>
<circle cx="171" cy="112" r="31" fill="url(#tkCat)"/>
<path d="M156 88q4 10 2 18M171 84v18M186 88q-4 10-2 18" stroke="#b85a14" stroke-width="4.4" fill="none" stroke-linecap="round"/>
<ellipse cx="159" cy="112" rx="6" ry="7.4" fill="#fff"/><ellipse cx="183" cy="112" rx="6" ry="7.4" fill="#fff"/>
<circle cx="159" cy="113" r="3.8" fill="#1d4a2a"/><circle cx="183" cy="113" r="3.8" fill="#1d4a2a"/><circle cx="160.6" cy="110.6" r="1.3" fill="#fff"/><circle cx="184.6" cy="110.6" r="1.3" fill="#fff"/>
<path d="M165 124h12l-6 7z" fill="#e86a8a"/><path d="M171 131q0 7-9 6M171 131q0 7 9 6" stroke="#8a4a3a" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path d="M146 122l-24-5M147 130l-23 4M196 122l24-5M195 130l23 4" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
<circle cx="150" cy="126" r="6" fill="#f0a08a" opacity=".5"/><circle cx="192" cy="126" r="6" fill="#f0a08a" opacity=".5"/></g></svg>`;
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
    q('prestasi').onclick=()=>this.start('prestasi');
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
