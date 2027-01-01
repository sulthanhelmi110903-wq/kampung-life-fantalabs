import Phaser from 'phaser';
import {tex,hero,house} from './art';
import {Save} from './save';
import {DPR} from './hd';
import {dialog,close} from './ui';

export interface MabarPlayer{id:string;name:string;x:number;y:number;dir:number;frame:number;shirt:string;pants:string;hair:number;area:string;house:number;land:number;roof:number;wall:number;emote:string;emoteAt:number;joined:number;seen:number}
interface Chat{id:string;from:string;name:string;text:string;at:number}
interface NpcSnap{name:string;x:number;y:number;room:string}
interface RoomData{players?:Record<string,MabarPlayer>;chats?:Record<string,Chat>;npc?:{host:string;at:number;list:NpcSnap[]};event?:{id:string;kind:string;label:string;x:number;y:number;at:number;from:string}}
interface Cfg{databaseURL:string;apiKey?:string;projectId?:string}
type Mode='off'|'demo'|'firebase';
const esc=(s:string)=>s.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]!));
const cleanCode=(s:string)=>s.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const newCode=()=>Array.from({length:6},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random()*32)]).join('');
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);
// Config publik bawaan (bukan rahasia): akses dijaga rules Realtime Database, bukan apiKey.
const DEFAULT_FIREBASE:Cfg={databaseURL:'https://kampung-life-default-rtdb.asia-southeast1.firebasedatabase.app',apiKey:'AIzaSyCmXSAtABT60Ar22Y5k7i6_H0nVe0V52f4',projectId:'kampung-life'};
const overrideConfig=():Cfg|null=>{
  const w=(window as unknown as {KAMPUNG_FIREBASE?:Cfg}).KAMPUNG_FIREBASE;
  if(w?.databaseURL?.startsWith('https://'))return w;
  try{const c=JSON.parse(localStorage.getItem('kl.firebase')||'null') as Cfg|null;return c?.databaseURL?.startsWith('https://')?c:null}catch{return null}
};
export const firebaseConfig=():Cfg=>overrideConfig()??DEFAULT_FIREBASE;
const usingDefaultConfig=()=>!overrideConfig();

export function makeMabar(sc:Phaser.Scene,s:Save,say:(t:string)=>void,getNpc:()=>NpcSnap[],applyNpc:(list:NpcSnap[])=>void){
  const id=uid();let mode:Mode='off',code='',host=false,lastSend=0,lastNpc=0,lastState='',seq=0;
  let players=new Map<string,MabarPlayer>(),chats:Chat[]=[],event:RoomData['event'];
  const sprites=new Map<string,{img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;bubble:Phaser.GameObjects.Text;tx:number;ty:number;look:string}>();
  const houses=new Map<string,{img:Phaser.GameObjects.Image;label:Phaser.GameObjects.Text;look:string}>();
  let bc:BroadcastChannel|null=null,es:EventSource|null=null,botTimer=0,botOn=false;
  const cfg=()=>firebaseConfig();
  const base=()=>cfg()!.databaseURL.replace(/\/$/,'');
  const url=(p:string)=>`${base()}/kampungLife/rooms/${code}/${p}.json${cfg()?.apiKey?`?key=${encodeURIComponent(cfg()!.apiKey!)}`:''}`;
  const req=async(p:string,method:string,body?:unknown)=>{const r=await fetch(url(p),{method,headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
    if(!r.ok){const bodyText=await r.text().catch(()=>'');
      if(r.status===401||r.status===403||/permission denied/i.test(bodyText))throw new Error('Firebase menolak akses (Permission denied): rules Realtime Database belum mengizinkan baca/tulis kampungLife/rooms. Pasang rules persis di docs/MABAR-FIREBASE.md lewat Firebase Console > Realtime Database > Rules, lalu coba lagi.');
      throw new Error('Firebase '+r.status+(bodyText?': '+bodyText.slice(0,120):''))}
    return r};
  const me=():MabarPlayer=>({id,name:s.name,x:Math.round(s.x),y:Math.round(s.y),dir:0,frame:0,shirt:s.shirt,pants:s.pants,hair:s.hair,area:s.usaha.kota?'kota':'desa',house:s.p5.house,land:s.p5.land,roof:s.p5.roof,wall:s.p5.wall,emote:'',emoteAt:0,joined:joinedAt,seen:Date.now()});
  let joinedAt=Date.now(),myEmote='',myEmoteAt=0;
  const state=(dir:number,frame:number)=>({...me(),dir,frame,emote:myEmote,emoteAt:myEmoteAt});
  function setRoom(data:RoomData|null){
    const now=Date.now();players=new Map(Object.entries(data?.players||{}).filter(([,p])=>p&&now-(p.seen||0)<15000));
    chats=Object.values(data?.chats||{}).sort((a,b)=>a.at-b.at).slice(-30);event=data?.event;
    const alive=[...players.values()].sort((a,b)=>a.joined-b.joined);host=alive[0]?.id===id;
    if(data?.npc&&data.npc.host!==id&&now-data.npc.at<5000)applyNpc(data.npc.list||[]);
    renderChat();syncSprites();
  }
  function merge(path:string,data:unknown){
    // patch SSE Firebase: gabung dangkal per cabang agar hemat dan tidak menimpa cabang lain
    const cur:RoomData={players:Object.fromEntries(players),chats:Object.fromEntries(chats.map(c=>[c.id,c])),event};
    if(path==='/'&&data&&typeof data==='object')return setRoom(data as RoomData);
    const parts=path.split('/').filter(Boolean);let o:any=cur;
    for(let i=0;i<parts.length-1;i++)o=o[parts[i]]??={};
    if(parts.length){if(data===null)delete o[parts.at(-1)!];else o[parts.at(-1)!]=data}
    setRoom(cur);
  }
  async function sendPlayer(p:MabarPlayer){
    if(mode==='demo')bc?.postMessage({t:'player',p});
    else if(mode==='firebase')await req('players/'+id,'PUT',p).catch(()=>{});
  }
  async function sendChat(text:string){
    const c:Chat={id:uid(),from:id,name:s.name,text:text.slice(0,120),at:Date.now()};
    chats=[...chats,c].slice(-30);renderChat();
    if(mode==='demo')bc?.postMessage({t:'chat',c});
    else if(mode==='firebase')await req('chats/'+c.id,'PUT',c).catch(e=>say('Chat gagal terkirim. '+(e instanceof Error?e.message:'Periksa aturan Firebase.')));
  }
  async function sendEvent(kind:string,label:string,x:number,y:number){
    const e={id:uid(),kind,label,x,y,at:Date.now(),from:s.name};event=e;showEvent();
    if(mode==='demo')bc?.postMessage({t:'event',e});
    else if(mode==='firebase')await req('event','PUT',e).catch(()=>{});
  }
  function showEvent(){if(event)say(`${event.label} oleh ${event.from}. Tanda bintang di minimap menunjukkan titik kumpul.`)}
  function connectDemo(c:string){
    disconnect(false);mode='demo';code=c;joinedAt=Date.now();players=new Map([[id,me()]]);host=true;
    bc=new BroadcastChannel('kampung-life-mabar-'+c);
    bc.onmessage=e=>{const m=e.data;
      if(m.t==='player'){players.set(m.p.id,m.p);const alive=[...players.values()].filter(p=>Date.now()-p.seen<15000).sort((a,b)=>a.joined-b.joined);host=alive[0]?.id===id;syncSprites();renderChat()}
      if(m.t==='chat'&&!chats.some(x=>x.id===m.c.id)){chats=[...chats,m.c].slice(-30);renderChat()}
      if(m.t==='event'){event=m.e;showEvent()}
      if(m.t==='npc'&&m.host!==id)applyNpc(m.list);
      if(m.t==='leave'){players.delete(m.id);syncSprites();renderChat()}
      if(m.t==='hello')void sendPlayer(state(0,0));
    };
    bc.postMessage({t:'hello',id});void sendPlayer(state(0,0));
    say(`Mode demo lokal aktif, kode ${c}. Buka tab/perangkat browser yang sama untuk pemain kedua, atau nyalakan pemain demo. Ini bukan online Firebase.`);
  }
  async function connectFirebase(c:string,create:boolean){
    disconnect(false);mode='firebase';code=c;joinedAt=Date.now();players=new Map([[id,me()]]);
    try{
      if(create)await req('meta','PUT',{created:Date.now(),by:s.name,version:1});
      await req('players/'+id,'PUT',state(0,0));
      es=new EventSource(url('').replace('/.json','/.json'));
      const on=(ev:MessageEvent)=>{try{const d=JSON.parse(ev.data);merge(d.path||'/',d.data)}catch{}};
      es.addEventListener('put',on as EventListener);es.addEventListener('patch',on as EventListener);
      es.onerror=()=>say('Koneksi Firebase terputus atau rules menolak baca kampungLife/rooms (Permission denied). Pasang rules di docs/MABAR-FIREBASE.md lewat Firebase Console > Realtime Database > Rules. Data lokal tetap aman.');
      say(`Mabar Firebase aktif. Kode room ${c}, bagikan ke teman.`);
    }catch(e){mode='off';say('Gagal masuk Firebase. '+(e instanceof Error&&/Permission denied|Firebase \d/.test(e.message)?e.message:'Periksa koneksi, databaseURL, dan aturan Realtime Database.'))}
  }
  function disconnect(notify=true){
    if(mode==='demo')bc?.postMessage({t:'leave',id});
    if(mode==='firebase')void req('players/'+id,'DELETE').catch(()=>{});
    bc?.close();es?.close();bc=null;es=null;mode='off';code='';host=false;botOn=false;
    players.clear();chats=[];event=undefined;syncSprites();renderChat();
    if(notify)say('Keluar dari room mabar.');
  }
  function texture(p:MabarPlayer,dir:number,frame:number){
    const k=`mabar_${p.id}_${dir}${frame}`,look=p.shirt+p.pants+p.hair;
    const cur=sprites.get(p.id);if(cur&&cur.look!==look){for(let d=0;d<4;d++)for(let f=0;f<12;f++)sc.textures.remove(`mabar_${p.id}_${d}${f}`);cur.look=look}
    if(!sc.textures.exists(k))tex(sc,k,96,126,c=>hero(c,dir,frame,p.shirt,p.pants,'',p.hair),DPR);
    return k;
  }
  function syncSprites(){
    const seen=new Set<string>();
    for(const p of players.values()){
      if(p.id===id)continue;seen.add(p.id);
      let o=sprites.get(p.id);
      if(!o){const img=sc.add.image(p.x,p.y,texture(p,p.dir,p.frame)).setOrigin(.5,.91).setScale(1/DPR);
        const label=sc.add.text(p.x,p.y-112,p.name,{fontFamily:'Verdana',fontSize:'15px',fontStyle:'bold',color:'#fff7dc',backgroundColor:'#2f5d2acc',padding:{x:7,y:3}}).setOrigin(.5,1);
        const bubble=sc.add.text(p.x,p.y-140,'',{fontFamily:'Verdana',fontSize:'14px',color:'#2a190b',backgroundColor:'#fff7dc',padding:{x:8,y:5},wordWrap:{width:190},align:'center'}).setOrigin(.5,1).setVisible(false);
        o={img,label,bubble,tx:p.x,ty:p.y,look:p.shirt+p.pants+p.hair};sprites.set(p.id,o)}
      o.tx=p.x;o.ty=p.y;o.label.setText(p.name+(p.id==='demo-bot'?' (demo)':''));
      const last=[...chats].reverse().find(c=>c.from===p.id&&Date.now()-c.at<6000);
      const txt=p.emote&&Date.now()-p.emoteAt<4000?p.emote:last?.text||'';
      o.bubble.setText(txt).setVisible(!!txt);
      o.img.setTexture(texture(p,p.dir||0,p.frame||0));
    }
    for(const [pid,o] of sprites)if(!seen.has(pid)){o.img.destroy();o.label.destroy();o.bubble.destroy();sprites.delete(pid)}
    syncHouses();
  }
  function syncHouses(){
    const list=[...players.values()].filter(p=>p.id!==id).sort((a,b)=>a.joined-b.joined).slice(0,8),seen=new Set<string>();
    list.forEach((p,i)=>{
      seen.add(p.id);const x=2460+i*92,y=2765,look=`${p.house}${p.roof}${p.wall}${p.land}`;
      let o=houses.get(p.id);
      if(!o||o.look!==look){o?.img.destroy();o?.label.destroy();
        const k='mabarhouse_'+p.id;tex(sc,k,330,276,c=>house(c,['#e8cf93','#f3e2b5','#cfe0c0','#e8b7a0'][p.wall]||'#e8cf93',['#b4452f','#8d4a2e','#4f7d46','#2f6f8f'][p.roof]||'#b4452f','RUMAH '+p.name.toUpperCase().slice(0,12)));
        const img=sc.add.image(x,y,k).setOrigin(.5,.94).setScale(p.house?.34+p.house*.05:.28).setAlpha(p.house?1:.55).setDepth(y);
        const label=sc.add.text(x,y+8,(p.house?'Rumah ':'Lahan ')+p.name,{fontFamily:'Verdana',fontSize:'13px',fontStyle:'bold',color:'#ffedb8',backgroundColor:'#5b381ccc',padding:{x:6,y:3}}).setOrigin(.5,0).setDepth(y+5);
        o={img,label,look};houses.set(p.id,o)}
      o.img.setPosition(x,y);o.label.setPosition(x,y+8);
    });
    for(const [pid,o] of houses)if(!seen.has(pid)){o.img.destroy();o.label.destroy();houses.delete(pid)}
  }
  function renderChat(){
    const el=document.getElementById('mabar-chat');if(el)el.innerHTML=chats.length?chats.map(c=>`<div><b>${esc(c.name)}:</b> ${esc(c.text)}</div>`).join(''):'<div>Belum ada chat.</div>';
    const st=document.getElementById('mabar-status');
    if(st)st.textContent=mode==='off'?'Belum masuk room':`${mode==='firebase'?'Online Firebase':'Demo lokal (bukan online)'} · kode ${code} · ${players.size} pemain · ${host?'kamu host NPC':'host pemain lain'}`;
    const list=document.getElementById('mabar-players');
    if(list)list.innerHTML=[...players.values()].sort((a,b)=>a.joined-b.joined).map(p=>`<span class="mabar-chip">${esc(p.name)}${p.id===id?' (kamu)':''}</span>`).join('')||'<span>Belum ada pemain.</span>';
  }
  function panel(){
    const c=cfg(),bawaan=usingDefaultConfig();
    dialog('Mabar Kampung Life',`<div class="mabar-box">
      <p id="mabar-status"></p><div id="mabar-players" class="mabar-players"></div>
      <label>Kode room<input id="mabar-code" maxlength="6" value="${esc(code||newCode())}" autocomplete="off"></label>
      <div class="mabar-grid">
        <button class="btn" id="mabar-create">Buat room Firebase</button>
        <button class="btn" id="mabar-join">Gabung Firebase</button>
        <button class="btn" id="mabar-demo">Demo lokal 2 pemain</button>
        <button class="btn" id="mabar-bot">${botOn?'Matikan':'Nyalakan'} pemain demo</button>
      </div>
      <div id="mabar-chat" class="mabar-chat" aria-live="polite"></div>
      <label>Chat<input id="mabar-text" maxlength="120" placeholder="Tulis pesan untuk room"></label>
      <div class="mabar-grid"><button class="btn" id="mabar-send">Kirim chat</button>
      ${['Halo!','Ayo mancing','Mantap','Sini kumpul'].map(e=>`<button class="btn mabar-emote" data-e="${e}">${e}</button>`).join('')}</div>
      <h3>Aktivitas bareng</h3><div class="mabar-grid">
        <button class="btn" data-act="mancing">Mancing bareng</button>
        <button class="btn" data-act="api">Api unggun gunung</button>
        <button class="btn" data-act="balai">Kumpul balai desa</button>
        <button class="btn" data-act="kota">Jalan ke kota</button>
      </div>
      <details><summary>Konfigurasi Firebase gratis</summary>
      <p>${bawaan?'Config bawaan aktif: project kampung-life sudah terintegrasi, langsung buat atau gabung room tanpa menempel config. Tempel JSON di bawah hanya bila ingin override ke project Firebase lain.':'Config override aktif dari perangkat ini (window/localStorage), menggantikan config bawaan kampung-life. Kosongkan kotak di bawah lalu simpan untuk kembali ke config bawaan.'}</p>
      <label>Config JSON override<textarea id="mabar-cfg" rows="4" placeholder='{"databaseURL":"https://NAMA-default-rtdb.firebaseio.com","apiKey":"..."}'>${bawaan?'':esc(JSON.stringify(c))}</textarea></label>
      <button class="btn" id="mabar-savecfg">Simpan config override</button>
      <p><small>Mabar online butuh rules Realtime Database yang mengizinkan baca/tulis hanya jalur kampungLife/rooms. Jika muncul Permission denied, rules itu belum dipasang: contoh persisnya ada di docs/MABAR-FIREBASE.md. Jangan pakai aturan terbuka untuk data pribadi.</small></p></details>
      </div>`,[['Tutup',()=>{}],...(mode!=='off'?[['Keluar room',()=>disconnect()] as [string,()=>void]]:[])]);
    const q=<T extends HTMLElement>(x:string)=>document.querySelector<T>('#'+x)!;
    const codeVal=()=>cleanCode(q<HTMLInputElement>('mabar-code').value)||newCode();
    q('mabar-create').onclick=()=>{close();void connectFirebase(codeVal(),true)};
    q('mabar-join').onclick=()=>{close();void connectFirebase(codeVal(),false)};
    q('mabar-demo').onclick=()=>{connectDemo(codeVal());panel()};
    q('mabar-bot').onclick=()=>{if(mode!=='demo')connectDemo(codeVal());botOn=!botOn;if(!botOn){players.delete('demo-bot');syncSprites()}panel()};
    q('mabar-send').onclick=()=>{const i=q<HTMLInputElement>('mabar-text');if(mode==='off')return say('Masuk room dulu untuk chat.');if(i.value.trim()){void sendChat(i.value.trim());i.value=''}};
    document.querySelectorAll<HTMLElement>('.mabar-emote').forEach(b=>b.onclick=()=>{myEmote=b.dataset.e||'';myEmoteAt=Date.now();void sendChat(myEmote);void sendPlayer(state(0,0))});
    document.querySelectorAll<HTMLElement>('[data-act]').forEach(b=>b.onclick=()=>{if(mode==='off')return say('Masuk room dulu untuk aktivitas bareng.');
      const a=b.dataset.act;const spot=a==='mancing'?['Mancing bareng di dermaga',3000,1400]:a==='api'?['Api unggun di gunung',3100,360]:a==='kota'?['Kumpul di terminal, jalan ke kota',1060,2690]:['Kumpul di balai desa',920,2140];
      void sendEvent(a!,spot[0] as string,spot[1] as number,spot[2] as number);close()});
    q('mabar-savecfg').onclick=()=>{const raw=q<HTMLTextAreaElement>('mabar-cfg').value.trim();
      if(!raw){localStorage.removeItem('kl.firebase');say('Override dihapus. Config bawaan kampung-life aktif lagi, langsung buat atau gabung room.');panel();return}
      try{const v=JSON.parse(raw);if(!String(v.databaseURL||'').startsWith('https://'))throw 0;localStorage.setItem('kl.firebase',JSON.stringify(v));say('Config override tersimpan di perangkat ini, menggantikan config bawaan. Sekarang buat atau gabung room.');panel()}catch{say('Config tidak valid. Wajib JSON dengan databaseURL https, atau kosongkan untuk config bawaan.')}};
    renderChat();
  }
  function tick(dt:number,dir:number,frame:number){
    const now=Date.now();
    for(const o of sprites.values()){o.img.x+=(o.tx-o.img.x)*Math.min(1,dt*10);o.img.y+=(o.ty-o.img.y)*Math.min(1,dt*10);o.img.setDepth(o.img.y);o.label.setPosition(o.img.x,o.img.y-112).setDepth(o.img.y+2);o.bubble.setPosition(o.img.x,o.img.y-142).setDepth(o.img.y+3)}
    if(mode==='off')return;
    if(botOn&&(botTimer-=dt)<0){botTimer=.25;const t=now/1000;
      players.set('demo-bot',{id:'demo-bot',name:'Teman Demo',x:Math.round(s.x+Math.sin(t)*130),y:Math.round(s.y+Math.cos(t*.8)*70),dir:Math.abs(Math.cos(t))>.5?2:0,frame:Math.floor(t*7)%8,shirt:'#2f6f8f',pants:'#4a3527',hair:1,area:s.usaha.kota?'kota':'desa',house:2,land:2,roof:2,wall:2,emote:Math.floor(t)%12===0?'Ayo mancing!':'',emoteAt:now,joined:joinedAt+1,seen:now});syncSprites();renderChat()}
    const p=state(dir,frame),key=JSON.stringify([p.x,p.y,p.dir,p.frame,p.area,p.emote]);
    if((key!==lastState&&now-lastSend>150)||now-lastSend>2500){lastState=key;lastSend=now;players.set(id,p);void sendPlayer(p)}
    if(host&&now-lastNpc>1000){lastNpc=now;const list=getNpc().slice(0,90);
      if(mode==='demo')bc?.postMessage({t:'npc',host:id,list});
      else if(mode==='firebase')void req('npc','PUT',{host:id,at:now,list}).catch(()=>{})}
    if(seq++%120===0){for(const [pid,p2] of players)if(pid!==id&&pid!=='demo-bot'&&now-p2.seen>15000)players.delete(pid);syncSprites()}
  }
  return{panel,tick,disconnect,active:()=>mode!=='off',event:()=>event,players:()=>[...players.values()]};
}
