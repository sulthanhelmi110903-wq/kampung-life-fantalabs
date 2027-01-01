/** Tampilan awal: desa hidup berlapis (gunung, masjid, warung, jalan, sawah,
    sungai, pohon, hewan) — SVG prosedural detail, animasi awan/burung/air/
    bendera/lampu, parallax mengikuti sentuhan. Bukan bentuk datar. */
const speck=(n:number,x:number,y:number,w:number,h:number,c:string,r=3)=>Array.from({length:n},()=>`<circle cx="${(x+Math.random()*w).toFixed(0)}" cy="${(y+Math.random()*h).toFixed(0)}" r="${(1+Math.random()*r).toFixed(1)}" fill="${c}" opacity="${(.25+Math.random()*.5).toFixed(2)}"/>`).join('');
const cloud=(x:number,y:number,s:number,d:number)=>`<g class="mb-cloud" style="animation-duration:${d}s" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="90" ry="26" fill="#fff" opacity=".92"/><ellipse cx="-52" cy="8" rx="58" ry="20" fill="#eef6ff"/><ellipse cx="54" cy="9" rx="64" ry="21" fill="#fff"/><ellipse cx="4" cy="-18" rx="56" ry="24" fill="#fff"/><ellipse cx="0" cy="14" rx="84" ry="14" fill="#cfe4f5" opacity=".55"/></g>`;
const bird=(x:number,y:number,d:number)=>`<g class="mb-bird" style="animation-duration:${d}s" transform="translate(${x} ${y})"><path d="M0 0q10-9 20 0q10-9 20 0" fill="none" stroke="#33506b" stroke-width="3.4" stroke-linecap="round"/></g>`;
const tree=(x:number,y:number,s:number)=>`<g class="mb-sway" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="4" rx="52" ry="10" fill="#1d3a12" opacity=".35"/><path d="M-7 0c2-34 4-58 2-84l14 0c-2 28 0 52 4 84z" fill="#6b4526"/><path d="M0-58c-22-16-38-24-54-26M4-72c20-18 36-26 52-28M2-84c-4-20-12-34-24-44" stroke="#5a3a1e" stroke-width="9" fill="none" stroke-linecap="round"/>
${[[-52,-96,46],[-8,-126,58],[42,-100,48],[0,-88,52],[-34,-70,38],[36,-66,36]].map(([cx,cy,r],i)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${['#2f6b24','#3f8430','#4f9a38','#35752a','#57a83e','#2a5f20'][i]}"/>`).join('')}
${speck(26,-80,-150,160,90,'#bfe89a',4)}${speck(14,-70,-140,140,80,'#1d4a16',5)}
<circle cx="-30" cy="-104" r="5" fill="#e86a4a"/><circle cx="26" cy="-118" r="5" fill="#f09a3a"/><circle cx="8" cy="-78" r="5" fill="#e86a4a"/></g>`;
const palm=(x:number,y:number,s:number)=>`<g class="mb-sway" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="4" rx="46" ry="9" fill="#1d3a12" opacity=".35"/><path d="M0 0c6-52 16-96 34-132" stroke="#7a5a34" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M2-24h14M8-52h14M16-80h14M24-106h13" stroke="#5a3f22" stroke-width="4"/>
${[-150,-105,-60,-15,30,75].map(a=>`<path d="M34-132q${(Math.cos(a*Math.PI/180)*86).toFixed(0)} ${(Math.sin(a*Math.PI/180)*52-26).toFixed(0)} ${(Math.cos(a*Math.PI/180)*128).toFixed(0)} ${(Math.sin(a*Math.PI/180)*74+26).toFixed(0)}" stroke="#35752a" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}
<circle cx="26" cy="-124" r="9" fill="#8a6a2a"/><circle cx="44" cy="-120" r="8" fill="#a07c30"/></g>`;
const house=(x:number,y:number,s:number,wall:string,roof:string)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="6" rx="118" ry="14" fill="#1d3a12" opacity=".32"/>
<rect x="-92" y="-96" width="184" height="96" fill="${wall}"/><rect x="58" y="-96" width="34" height="96" fill="#000" opacity=".16"/>
${Array.from({length:6},(_,i)=>`<path d="M-92 ${-82+i*15}h184" stroke="#00000022" stroke-width="3"/>`).join('')}
<rect x="-92" y="-14" width="184" height="14" fill="#8a7a68"/>${speck(16,-90,-14,180,12,'#5a4a3a',3)}
<path d="M-116-92L0-168l116 76z" fill="${roof}"/><path d="M0-168l116 76H0z" fill="#000" opacity=".2"/>
${Array.from({length:5},(_,i)=>`<path d="M${-96+i*8} ${-104-i*13}q96 ${-34-i*2} 192 0" stroke="#00000038" stroke-width="4" fill="none"/>`).join('')}
<path d="M-116-92h232" stroke="#4d2f17" stroke-width="8"/><rect x="-8" y="-176" width="16" height="14" rx="4" fill="#6b4526"/>
<rect x="-24" y="-72" width="48" height="72" rx="4" fill="#6b4526"/><rect x="-18" y="-66" width="36" height="60" fill="#7d5430"/><circle cx="14" cy="-36" r="4" fill="#ffd23f"/>
${[-72,44].map(wx=>`<rect x="${wx}" y="-74" width="34" height="40" fill="#5a3a1e"/><rect x="${wx+4}" y="-70" width="26" height="32" fill="#bfe3f5"/><path d="M${wx+4} -38l26-32" stroke="#fff" stroke-width="5" opacity=".65"/><path d="M${wx+17} -70v32M${wx+4} -54h26" stroke="#5a3a1e" stroke-width="3"/><rect x="${wx-2}" y="-34" width="38" height="9" fill="#8a5a30"/><circle cx="${wx+6}" cy="-38" r="5" fill="#e86a9a"/><circle cx="${wx+18}" cy="-40" r="5" fill="#ffd23f"/><circle cx="${wx+29}" cy="-38" r="5" fill="#e86a4a"/>`).join('')}
<circle cx="34" cy="-84" r="7" fill="#ffe9a8" class="mb-lamp"/><path d="M-104 0q10-22 26-24M78 0q4-20 24-24" stroke="#35752a" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
const lamp=(x:number,y:number,s:number)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="3" rx="26" ry="6" fill="#1d3a12" opacity=".3"/><rect x="-4" y="-118" width="8" height="118" fill="#3a3f4a"/><path d="M0-118q26-8 34 8" stroke="#3a3f4a" stroke-width="7" fill="none"/><circle cx="36" cy="-104" r="17" fill="#ffe9a8" opacity=".35" class="mb-lamp"/><circle cx="36" cy="-104" r="9" fill="#fff3c0" stroke="#8a6a2a" stroke-width="3"/></g>`;
const chicken=(x:number,y:number,s:number,c:string)=>`<g class="mb-bob" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="20" ry="5" fill="#1d3a12" opacity=".3"/><ellipse cx="0" cy="-14" rx="22" ry="15" fill="${c}"/><path d="M-18-22q-16-14-12-30 12 4 18 16" fill="${c}"/><circle cx="20" cy="-28" r="10" fill="${c}"/><path d="M14-38q4-8 10-2 6-6 8 2-8 4-18 0" fill="#d93a2e"/><path d="M29-28l12 4-12 5z" fill="#f09a1e"/><circle cx="23" cy="-30" r="2.4" fill="#222"/><path d="M-6-2v10M8-2v10" stroke="#d98a2e" stroke-width="3.4"/></g>`;
const fence=(x:number,y:number,n:number,s:number)=>`<g transform="translate(${x} ${y}) scale(${s})">${Array.from({length:n},(_,i)=>`<rect x="${i*44}" y="${-34-(i%2)*4}" width="10" height="40" rx="3" fill="#8a5a30"/><path d="M${i*44} ${-34-(i%2)*4}l5-8 5 8" fill="#a06a38"/>`).join('')}<rect x="-6" y="-26" width="${n*44}" height="7" fill="#7d5430"/><rect x="-6" y="-12" width="${n*44}" height="7" fill="#7d5430"/></g>`;
const grass=(x:number,y:number,s:number)=>`<g transform="translate(${x} ${y}) scale(${s})">${[-16,-8,0,8,16].map((dx,i)=>`<path d="M${dx} 0q${dx/2} ${-26-i*3} ${dx*1.4} ${-40-(i%3)*8}" stroke="${i%2?'#4f9a38':'#35752a'}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}<circle cx="-10" cy="-30" r="5" fill="#ffd23f"/><circle cx="12" cy="-38" r="5" fill="#ff9ecf"/></g>`;
function layer1(){return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="mbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb2e8"/><stop offset=".45" stop-color="#a8dcf5"/><stop offset=".72" stop-color="#ffe9b8"/><stop offset="1" stop-color="#ffd98a"/></linearGradient>
<radialGradient id="mbSun"><stop offset="0" stop-color="#fffbe8"/><stop offset=".35" stop-color="#ffe98a"/><stop offset="1" stop-color="#ffe98a" stop-opacity="0"/></radialGradient>
<linearGradient id="mbMtn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fa8a0"/><stop offset=".5" stop-color="#4f7d6b"/><stop offset="1" stop-color="#33543f"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#mbSky)"/>
<circle cx="1330" cy="128" r="190" fill="url(#mbSun)"/><circle cx="1330" cy="128" r="56" fill="#fff3b0" stroke="#ffd23f" stroke-width="6"/>
${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${(1330+Math.cos(a)*72).toFixed(0)} ${(128+Math.sin(a)*72).toFixed(0)}L${(1330+Math.cos(a)*104).toFixed(0)} ${(128+Math.sin(a)*104).toFixed(0)}" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" opacity=".75"/>`}).join('')}
${cloud(240,104,1,74)}${cloud(760,70,.72,92)}${cloud(1180,150,.86,64)}${cloud(420,190,.55,84)}
${bird(520,150,26)}${bird(980,110,32)}${bird(300,230,38)}
<path d="M430 580L880 150l120 60 330 370z" fill="url(#mbMtn)"/>
<path d="M880 150l120 60 330 370H880z" fill="#22402e" opacity=".38"/>
<path d="M880 150l-150 150 90 26 60-70 66 62 54-108z" fill="#eef4f2"/><path d="M880 150l66 62 54-108z" fill="#c9d8d4"/>
${[0,1,2,3,4,5].map(i=>`<path d="M${600+i*36} ${470-i*44}q150 ${-40-i*8} 330 ${10+i*16}" stroke="#ffffff2e" stroke-width="${10-i}" fill="none"/>`).join('')}
${speck(90,560,330,560,230,'#1d4a2a',6)}${speck(50,600,300,480,200,'#9fd08a',4)}
<ellipse cx="760" cy="392" rx="330" ry="34" fill="#fff" opacity=".34"/><ellipse cx="980" cy="452" rx="380" ry="38" fill="#fff" opacity=".26"/>
<path d="M0 600q260-190 520-96 240 86 430 30 260-76 650 66v300H0z" fill="#6aa84f"/>
<path d="M0 640q300-130 620-60 340 74 980-10v330H0z" fill="#4f8a38"/>
${speck(120,0,540,1600,180,'#2f6b24',6)}${speck(70,0,560,1600,150,'#bfe89a',4)}
</svg>`}
function layer2(){return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="mbDome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fc08a"/><stop offset=".55" stop-color="#1f8a5a"/><stop offset="1" stop-color="#11603c"/></linearGradient></defs>
${[0,1,2,3].map(i=>`<path d="M${-40+i*26} ${612+i*44}q300 ${-58+i*8} 560 ${-6+i*10}l-16 40q-280-40-560 14z" fill="${['#a8dc5a','#8fce4a','#79bd3e','#67a832'][i]}" stroke="#3f7a24" stroke-width="5"/><path d="M${-20+i*26} ${622+i*44}q290-52 520-4" stroke="#dff5ff" stroke-width="6" fill="none" opacity=".75"/>`).join('')}
${speck(90,0,600,520,190,'#eaffb0',3)}
<g transform="translate(1160 596)"><ellipse cx="10" cy="8" rx="190" ry="18" fill="#1d3a12" opacity=".32"/>
<rect x="-150" y="-128" width="300" height="128" fill="#f4ecd8"/><rect x="96" y="-128" width="54" height="128" fill="#000" opacity=".14"/>
${Array.from({length:5},(_,i)=>`<path d="M-150 ${-108+i*24}h300" stroke="#00000018" stroke-width="4"/>`).join('')}
${[-112,-56,44,100].map(wx=>`<path d="M${wx} 0v-66q17-26 34 0v66z" fill="#2a6a8a"/><path d="M${wx+5} -4v-58q12-20 24 0v58z" fill="#bfe3f5"/><path d="M${wx+8} -8l18-46" stroke="#fff" stroke-width="5" opacity=".6"/>`).join('')}
<path d="M-26 0v-84q26-34 52 0v84z" fill="#6b4526"/><path d="M-18 0v-76q18-26 36 0v76z" fill="#7d5430"/><circle cx="12" cy="-40" r="4.5" fill="#ffd23f"/>
<path d="M-172-124L0-196l172 72z" fill="#1f8a5a"/><path d="M0-196l172 72H0z" fill="#11603c"/>
<path d="M-78-188q78-108 156 0z" fill="url(#mbDome)"/>
${[-52,-26,0,26,52].map(dx=>`<path d="M${dx} -188q${dx*.4} -62 0 -96" stroke="#0d4a2e" stroke-width="5" fill="none" opacity=".65"/>`).join('')}
<path d="M-78-188q78-30 156 0" stroke="#ffd23f" stroke-width="7" fill="none"/>
<rect x="-4" y="-322" width="8" height="42" fill="#c9a227"/><path d="M14-338a20 20 0 1 0 10 34 16 16 0 1 1-10-34" fill="#ffd23f"/>
<g transform="translate(196 0)"><rect x="-26" y="-252" width="52" height="252" fill="#f4ecd8"/><rect x="8" y="-252" width="18" height="252" fill="#000" opacity=".14"/>
${[-210,-150,-90].map(wy=>`<path d="M-11 ${wy+44}v-30q11-16 22 0v30z" fill="#2a6a8a"/>`).join('')}
<rect x="-40" y="-272" width="80" height="22" rx="6" fill="#1f8a5a"/><path d="M-34-272q34-64 68 0z" fill="url(#mbDome)"/><rect x="-3" y="-340" width="6" height="30" fill="#c9a227"/><circle cx="0" cy="-346" r="7" fill="#ffd23f"/></g></g>
<g transform="translate(700 640)"><ellipse cx="8" cy="8" rx="180" ry="17" fill="#1d3a12" opacity=".34"/>
<rect x="-140" y="-118" width="280" height="118" fill="#e8cf93"/><rect x="92" y="-118" width="48" height="118" fill="#000" opacity=".15"/>
${Array.from({length:7},(_,i)=>`<path d="M-140 ${-102+i*16}h280" stroke="#b89a68" stroke-width="3"/>`).join('')}
<path d="M-168-112L0-186l168 74z" fill="#b4452f"/><path d="M0-186l168 74H0z" fill="#000" opacity=".2"/>
${Array.from({length:5},(_,i)=>`<path d="M${-140+i*10} ${-122-i*13}q140 ${-36-i*2} 280 0" stroke="#00000038" stroke-width="4" fill="none"/>`).join('')}
<rect x="-118" y="-164" width="236" height="44" rx="8" fill="#fff3d6" stroke="#8a5a30" stroke-width="6"/>
<text x="0" y="-134" text-anchor="middle" font-family="Georgia,serif" font-size="31" font-weight="bold" fill="#8a3a1e">WARUNG BU SRI</text>
<path d="M-148-104h296l-18 40H-130z" fill="#e86a4a"/>${Array.from({length:8},(_,i)=>`<path d="M${-148+i*37} -104h19l-4 40h-19z" fill="#fff3d6"/>`).join('')}
<rect x="-126" y="-58" width="252" height="16" fill="#8a5a30"/><rect x="-126" y="-42" width="252" height="42" fill="#a06a38"/>
${[-104,-64,-24,16,56,96].map((gx,i)=>`<rect x="${gx}" y="${-88-(i%2)*8}" width="26" height="30" rx="4" fill="${['#e86a4a','#ffd23f','#7fd16a','#4db2ff','#ff9ecf','#f09a3a'][i]}"/><rect x="${gx+3}" y="${-84-(i%2)*8}" width="8" height="22" fill="#fff" opacity=".45"/>`).join('')}
<circle cx="-96" cy="-96" r="9" fill="#ffe9a8" class="mb-lamp"/><circle cx="96" cy="-96" r="9" fill="#ffe9a8" class="mb-lamp"/>
<rect x="-164" y="-44" width="42" height="44" fill="#b07a42"/><path d="M-164-30h42M-164-15h42" stroke="#7d5430" stroke-width="4"/><circle cx="-152" cy="-50" r="10" fill="#f09a3a"/><circle cx="-134" cy="-50" r="10" fill="#e86a4a"/>
<rect x="126" y="-38" width="40" height="38" fill="#8a5a30"/><circle cx="138" cy="-44" r="10" fill="#7fd16a"/><circle cx="156" cy="-44" r="10" fill="#a8dc5a"/></g>
${house(330,626,.82,'#f0dcb0','#a83c2a')}${house(1450,650,.9,'#e8d8f0','#5a4a8a')}${house(455,598,.52,'#d8ecd0','#3f7a4a')}
${tree(150,640,1.05)}${tree(560,606,.72)}${tree(1010,624,.92)}${palm(1520,660,1)}${palm(70,700,.9)}
${fence(180,716,6,.9)}${fence(1240,724,6,.9)}
</svg>`}
function layer3(){return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
<linearGradient id="mbGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67a832"/><stop offset="1" stop-color="#2f6b24"/></linearGradient>
<linearGradient id="mbRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a068"/><stop offset="1" stop-color="#8a6238"/></linearGradient>
<linearGradient id="mbRiver" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fd0f0"/><stop offset=".5" stop-color="#3a9ad0"/><stop offset="1" stop-color="#7fd0f0"/></linearGradient></defs>
<path d="M0 690q420-70 820-34 420 38 780-6v250H0z" fill="url(#mbGround)"/>
${speck(160,0,680,1600,210,'#1d4a16',5)}${speck(110,0,700,1600,190,'#bfe89a',3)}
<path d="M-20 900q180-150 330-168 170-20 250 60l-40 108z" fill="url(#mbRiver)"/>
<path class="mb-water" d="M20 880q170-128 320-146M90 900q140-104 270-122" stroke="#dff5ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
${speck(26,30,760,430,120,'#fff',3)}
<path d="M690 900l120-238h120l190 238z" fill="url(#mbRoad)"/>
<path d="M690 900l120-238M1120 900L930 662" stroke="#6b4a26" stroke-width="10"/>
<path d="M790 900l70-238M990 900l-30-238" stroke="#7d5a34" stroke-width="16" opacity=".55"/>
${speck(90,720,680,360,210,'#5a3f22',5)}${speck(60,740,690,320,200,'#e8cf93',4)}
${[0,1,2,3,4].map(i=>`<ellipse cx="${860+i*8}" cy="${700+i*46}" rx="${26+i*14}" ry="${7+i*3}" fill="#a87f4e" opacity=".7"/>`).join('')}
<g transform="translate(612 760)"><ellipse cx="0" cy="4" rx="34" ry="7" fill="#1d3a12" opacity=".3"/><rect x="-6" y="-128" width="12" height="128" fill="#6b4526"/>
<path d="M-64-126h118l22 17-22 17H-64z" fill="#8a5a30" stroke="#4d2f17" stroke-width="4"/><text x="-4" y="-102" text-anchor="middle" font-size="19" font-weight="bold" fill="#fff3d6">PASAR</text>
<path d="M64-84H-52l-22 16 22 16H64z" fill="#7d5430" stroke="#4d2f17" stroke-width="4"/><text x="4" y="-61" text-anchor="middle" font-size="18" font-weight="bold" fill="#fff3d6">SAWAH</text></g>
<g transform="translate(1210 742)"><rect x="-4" y="-190" width="8" height="190" fill="#d8d8d8"/><g class="mb-flag"><path d="M4-190h96q-14 18 0 36H4z" fill="#d93a2e"/><path d="M4-154h96q-14 18 0 36H4z" fill="#fff"/></g><circle cx="0" cy="-196" r="8" fill="#ffd23f"/></g>
${lamp(700,760,1)}${lamp(1140,790,1.1)}
${chicken(560,842,1,'#fff3e0')}${chicken(650,866,.8,'#c97a3a')}${chicken(1260,852,.92,'#e8d8c0')}
<g transform="translate(1320 826)"><ellipse cx="0" cy="34" rx="86" ry="10" fill="#1d3a12" opacity=".3"/>
<circle cx="-52" cy="0" r="34" fill="none" stroke="#2b2b2b" stroke-width="7"/><circle cx="56" cy="0" r="34" fill="none" stroke="#2b2b2b" stroke-width="7"/>
<path d="M-52 0L-6-46h48L56 0L-14 0zM-6-46l-8-16M42-46l14-18" stroke="#2a7ac0" stroke-width="8" fill="none" stroke-linejoin="round"/>
<rect x="-26" y="-70" width="34" height="9" rx="4" fill="#6b4526"/><path d="M48-68h26" stroke="#2b2b2b" stroke-width="7" stroke-linecap="round"/></g>
${tree(90,880,1.25)}${palm(1540,900,1.2)}
${grass(240,892,1.2)}${grass(470,884,1)}${grass(1180,894,1.15)}${grass(1420,888,1)}
<path d="M0 900v-54q220 34 420 8t430-4 430 10 320-16v56z" fill="#24521a" opacity=".85"/>
${speck(80,0,850,1600,48,'#7fd16a',3)}
</svg>`}
export function menuBg(){
  document.getElementById('desabg')?.remove();
  const d=document.createElement('div');d.id='desabg';
  d.innerHTML=[[5,layer1()],[12,layer2()],[22,layer3()]].map(([k,h])=>`<div data-k="${k}">${h}</div>`).join('');
  document.getElementById('ui')!.before(d);
  const move=(e:PointerEvent)=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;for(const l of Array.from(d.children) as HTMLElement[]){const k=Number(l.dataset.k);l.style.transform=`translate(${-x*k}px,${-y*k/2}px)`}};
  addEventListener('pointermove',move);
  return()=>{removeEventListener('pointermove',move);d.remove()};
}
