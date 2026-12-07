/* Hüpfkomet: Rhythmus-Läufer mit Flugabschnitten und Übungsmodus */
{
/*PHYS*/
const T=40,PW=30,G=2600,JV=780,PADV=1060,FT=1500,FV=300,CEILH=7;
function buildLevel(segs){
  const H=8,rows=Array.from({length:H},()=>[]);
  for(const s of segs){const p=s.split('|').reverse();const n=Math.max(...p.map(r=>r.length));for(let h=0;h<H;h++)rows[h].push((p[h]||'').padEnd(n,'.'))}
  const R=rows.map(a=>a.join('')),len=R[0].length,blocks=[],spikes=[],pads=[],portals=[];
  for(let h=0;h<H;h++)for(let i=0;i<len;i++){const c=R[h][i],x=i*T,y=h*T;
    if(c==='#')blocks.push({x,y,w:T,h:T});else if(c==='^')spikes.push({x,y});else if(c==='o')pads.push({x,y});
    else if(c==='F'||c==='R')portals.push({x:x+T/2,t:c==='F'?'fly':'run'})}
  const zones=[];let st=null;for(const q of portals){if(q.t==='fly')st=q.x;else if(st!==null){zones.push([st,q.x]);st=null}}
  return{blocks,spikes,pads,portals,zones,ceil:CEILH*T,end:len*T};
}
function step(p,jump,L,dt,sp){
  const py=p.y,c0=p.x+PW/2;p.x+=sp*dt;const c1=p.x+PW/2;
  for(const q of L.portals)if(c0<q.x&&c1>=q.x){p.m=q.t;p.portal=q.t}
  if(p.m==='fly'){
    p.vy+=(jump?FT:-FT)*dt;p.vy=Math.max(-FV,Math.min(FV,p.vy));p.y+=p.vy*dt;p.g=false;
    if(p.y<=0){p.y=0;if(p.vy<0)p.vy=0;p.g=true}
    const top=L.ceil-PW;if(p.y>=top){p.y=top;if(p.vy>0)p.vy=0}
  }else{
    if(p.g&&jump){p.vy=JV;p.g=false;p.jumped=1}
    p.vy-=G*dt;p.y+=p.vy*dt;p.g=false;
    const l=p.x,r=p.x+PW;
    if(p.y<=0){p.y=0;p.vy=0;p.g=true}
    for(const b of L.blocks){if(r>b.x+1&&l<b.x+b.w-1){const top=b.y+b.h;if(py>=top-0.01&&p.y<=top){p.y=top;p.vy=0;p.g=true}}}
  }
  const l=p.x,r=p.x+PW;
  for(const b of L.blocks)if(r-3>b.x&&l+3<b.x+b.w&&p.y+3<b.y+b.h&&p.y+PW-3>b.y)return'dead';
  for(const s of L.spikes)if(r-3>s.x+13&&l+3<s.x+27&&p.y+3<s.y+22&&p.y+PW>s.y)return'dead';
  if(p.m!=='fly')for(const d of L.pads)if(r>d.x+6&&l<d.x+34&&p.y<=d.y+8&&p.y+PW>d.y){p.vy=PADV;p.g=false;p.pad=1}
  return p.x>L.end?'win':null;
}
/* Flugabschnitte: Spalten von unten nach oben, 7 Felder hoch */
function cols(list){const out=[];for(let h=CEILH-1;h>=0;h--)out.push(list.map(c=>c[h]||'.').join(''));return out.join('|')}
function wall(a,b,w){const c=[...'#######'].map((x,h)=>h>=a&&h<=b?'.':'#').join('');return Array(w).fill(c)}
const gap=n=>Array(n).fill('.......');
const LEVELS=[
 {name:'Kristallschlucht',hint:'leicht',speed:320,segs:[
  '...............',
  '.....^..........^.........^.........',
  '....^^...........^^..........^.......',
  '.......##........|...#######.......',
  '.....^....^^......^........',
  '....o^^^^^...........',
  '......####......|....^^^^^^.......',
  '...#.....##......^^......',
  '........##..........|...#.##....^^....',
  '...^^^........o^^^^^.......^......',
  '....##...##...##.......',
  '.....^^.....^^^...........',
  '..................']},
 {name:'Sternenturm',hint:'mittel',speed:370,segs:[
  '..............',
  '....^^.......^^^.........^.....',
  '..........##........|......####.........|....##^^####.........',
  '...o^^^^^^.....^^......',
  '.......####.....|...#..^^^^......',
  '.............##.......|.........##^^##.......|....#.^^^^.##.....',
  '..^.^.....^^^........',
  '....o.....#.......|....^^^^^^...........',
  '........###......|....##^^^##.......|.^^#####^^^.......',
  '...##..##..##..##.......',
  '..^^^......o^^^^^^.......^^^.......',
  '..................']},
 {name:'Meteorflug',hint:'mit Raketenflug',speed:340,segs:[
  '..............',
  '....^........^^.........^.......',
  '.......##.......|...######......',
  cols(['F......',...gap(6),...wall(1,3,2),...gap(5),...wall(3,5,2),...gap(5),...wall(0,2,2),...gap(5),...wall(2,4,2),...gap(5),...wall(4,6,2),...gap(5),...wall(1,3,3),...gap(5),'R......',...gap(6)]),
  '.....^^.......^.......##.....^^^......',
  '....o^^^^.........',
  cols(['F......',...gap(6),...wall(1,3,2),...gap(4),...wall(4,6,2),...gap(4),...wall(1,3,2),...gap(4),...wall(0,2,2),...gap(4),...wall(3,5,2),...gap(4),...wall(4,6,2),...gap(4),...wall(2,4,2),...gap(5),'R......',...gap(6)]),
  '......^.......^^........^......',
  '..................']},
 {name:'Eiswüste',hint:'schwer',speed:380,segs:[
  '..............',
  '....^^^........^^.........^^^.......',
  '........##..........|.....######.........|...#########...^^...',
  '...o^^^^^^......^^^.......',
  cols(['F......',...gap(5),...wall(2,4,2),...gap(4),...wall(0,2,2),...gap(4),...wall(3,5,2),...gap(4),...wall(1,3,2),...gap(4),...wall(4,6,2),...gap(4),...wall(2,3,3),...gap(5),'R......',...gap(6)]),
  '....^...^...^...^.........',
  '......##....##....##.......|...##..##..##..##..##.......',
  '..^^.....o^^^^^^.......^^^......',
  '..................']},
 {name:'Vulkanherz',hint:'sehr schwer',speed:400,segs:[
  '..............',
  '...^^^.......^^^........^........',
  '.......###......|....######.....|..##^^^^##......',
  cols(['F......',...gap(5),...wall(1,3,2),...gap(5),...wall(3,5,2),...gap(5),...wall(0,2,2),...gap(6),...wall(4,6,2),...gap(5),...wall(2,3,2),...gap(5),...wall(4,5,2),...gap(5),...wall(1,2,2),...gap(5),'R......',...gap(6)]),
  '....^^....^^^......^^.......',
  '...o^^^^^.....o^^^^^.........',
  '.........##.........|......##.##.........|...##^^^^^^##......',
  cols(['F......',...gap(5),...wall(3,4,3),...gap(5),...wall(0,1,2),...gap(6),...wall(4,6,2),...gap(6),...wall(2,3,2),...gap(5),'R......',...gap(6)]),
  '...^^^.....^^^......',
  '..................']},
 {name:"Dschungelpfad",hint:"mittel",speed:360,segs:["..............", "....o^^^^^...........", "....^^^........^^.........^^^.......", ".......##........|...#######.......", "......##......##......###......###.....##.....##............|......##......##......###......###.....##.....##............|..............##......###......###.....##.....##............|..............##......###..............##.....##............|............................................................|......##....................................................|F.....##.......................###...................R......", "...^^^........o^^^^^.......^......", ".....^....^^......^........", "........###......|....##^^^##.......|.^^#####^^^.......", "..^.^.....^^^........", ".................."]},
 {name:"Tiefseegrotte",hint:"mittel",speed:370,segs:["..............", ".......####.....|...#..^^^^......", "......##......##.....###......###......##.....###.............|......##......##.....###......###......##.....###.............|..............##..............###......##.....###.............|.......................................##.....###.............|..............................................................|......##.............###......................................|F.....##......##.....###......###......................R......", "......##....##....##.......|...##..##..##..##..##.......", ".....^....^^......^........", "..............###......###.....##.....##............|..............###......###.....##.....##............|.......................###.....##.....##............|......###......................##...................|......###...........................................|......###.....###...................................|F.....###.....###......###............##.....R......", "...o^^^^^^.....^^......", ".................."]},
 {name:"Zuckerwolken",hint:"schwer",speed:380,segs:["..............", "..^.^.....^^^........", "....^^...........^^..........^.......", "........###......|....##^^^##.......|.^^#####^^^.......", "...^^^........o^^^^^.......^......", "......###.....##......##.....##.....##.............|......###.....##......##.....##.....##.............|......###.............##............##.............|......................##............##.............|..............##.............##....................|......###.....##.............##....................|F.....###.....##......##.....##.....##......R......", "...^^^.......^^^........^........", "......####......|....^^^^^^.......", "....^^^........^^.........^^^.......", "....^...^...^...^.........", ".................."]},
 {name:"Sandsturm",hint:"schwer",speed:390,segs:["..............", "....^...^...^...^.........", "....o^^^^^...........", "....##...##...##.......", ".......##........|...#######.......", ".............###.....###............................................|.....................###............................................|......##......................##......##.....##.....###.............|......##.....###..............##......##.....##.....###.............|......##.....###.....###......##......##.....##.....###.............|......##.....###.....###......##......##.....##.....###.............|F.....##.....###.....###......##......##.....##.....###......R......", "...^^^........o^^^^^.......^......", "...^^^.......^^^........^........", "....^...^...^...^.........", "....##...##...##.......", "....o^^^^^...........", ".................."]},
 {name:"Gewitterturm",hint:"schwer",speed:400,segs:["..............", ".......####.....|...#..^^^^......", "..............##......##......##......##.....##......##............|..............##..............##......##.....##....................|......##......................##.............##....................|......##..............##.............................##............|......##......##......##..............##.............##............|......##......##......##......##......##.....##......##............|F.....##......##......##......##......##.....##......##.....R......", ".......####.....|...#..^^^^......", "..^.^.....^^^........", "...^^^.......^^^........^........", "......##......###.....##......##......##.....##.............|......##......###.....##......##......##.....##.............|......##......###.....##......##.............##.............|......##......###.....##....................................|..............###.....................##....................|..............................##......##.....##.............|F.....##..............##......##......##.....##......R......", "........##..........|...#.##....^^....", ".................."]},
 {name:"Neonstadt",hint:"sehr schwer",speed:410,segs:["..............", "........##..........|...#.##....^^....", "....^^.......^^^.........^.....", "...o^^^^^^.....^^......", "..............##......###.....##......###.....##.............|..............##......###.....##......###.....##.............|......###.............###.....##......###.....##.............|......###.............###.............###.....##.............|......###.....##..............................##.............|......###.....##..............##.............................|F.....###.....##......###.....##......###.............R......", "..^.^.....^^^........", ".....^....^^......^........", "...##..##..##..##.......", "...o^^^^^^.....^^......", "......##...........................................|...................................................|.............##.....###.....###......##............|......##.....##.....###.....###......##............|......##.....##.....###.....###......##............|......##.....##.....###.....###......##............|F.....##.....##.....###.....###......##.....R......", "....^^...........^^..........^.......", "...##..##..##..##.......", ".....^^.....^^^...........", ".................."]},
 {name:"Kosmos-Finale",hint:"sehr schwer",speed:420,segs:["..............", "......####......|....^^^^^^.......", "...^^^........o^^^^^.......^......", "......###......................##...........................|......###......................##...........................|...............##......##..............##.....##............|...............##......##..............##.....##............|......###......##......##......##......##.....##............|......###......##......##......##......##.....##............|F.....###......##......##......##......##.....##.....R......", "......####......|....^^^^^^.......", ".......###......|....######.....|..##^^^^##......", "......####......|....^^^^^^.......", "......###......##......###......##.............###......##............|......###......##......###.....................###....................|...............##......................###............................|...............##...............##.....###..............##............|......###..............###......##.....###.....###......##............|......###..............###......##.....###.....###......##............|F.....###......##......###......##.....###.....###......##.....R......", ".....^^.....^^^...........", ".......###......|....######.....|..##^^^^##......", "....o^^^^^...........", "......##..............##...........................|......................##...........................|.............###..............##.....##............|......##.....###..............##.....##............|......##.....###......##......##.....##............|......##.....###......##......##.....##............|F.....##.....###......##......##.....##.....R......", "....^^...........^^..........^.......", ".................."]}
];
/*ENDPHYS*/
const THEMES=[
 {sky:['#1c0f45','#a8357a','#ff8a3d'],sun:'#ffd27a',m1:'#6b2a77',m2:'#43195e',gr:'#2a1550',ed:'#9b6bff',dash:'#3a1f6b',bk:'#6a3fd1',bh:'#9b78f0',bl:'#2b1260',sp:'#3fe0c5',sh:'#b8fff1',sl:'#0f5e5a',bpm:124,key:0},
 {sky:['#0b0930','#33268a','#7a5ad6'],sun:'#e8e4ff',m1:'#2e2370',m2:'#1f1856',gr:'#151040',ed:'#7a8cff',dash:'#231a5a',bk:'#3d4fd1',bh:'#7f8cf5',bl:'#141a5e',sp:'#ffd23f',sh:'#fff3b0',sl:'#7a5a00',bpm:136,key:-2},
 {sky:['#071a33','#1f5a7a','#3fb6b0'],sun:'#ffe9a8',m1:'#17405a',m2:'#0f2c44',gr:'#0b2236',ed:'#3fe0c5',dash:'#123247',bk:'#1f7a8c',bh:'#5cc6d1',bl:'#0a3340',sp:'#ff7ac0',sh:'#ffd1ea',sl:'#7a1f4e',bpm:130,key:3},
 {sky:['#10234d','#4a8fd6','#c6f0ff'],sun:'#ffffff',m1:'#7fb2e0',m2:'#4f80bd',gr:'#dfefff',ed:'#ffffff',dash:'#b8d6f2',bk:'#7fd0ff',bh:'#d6f4ff',bl:'#2a6fa8',sp:'#5ad1ff',sh:'#ffffff',sl:'#1c4f80',bpm:140,key:5},
 {sky:['#1a0505','#6a1010','#ff5a1f'],sun:'#ffb347',m1:'#3a0d0d',m2:'#250707',gr:'#1a0808',ed:'#ff7a2f',dash:'#3a1010',bk:'#4a2a2a',bh:'#7a4a3a',bl:'#140404',sp:'#ff9548',sh:'#ffe0a0',sl:'#6a1a00',bpm:146,key:-3},
 {sky:['#06210f','#1f6b3a','#9be36a'],sun:'#fff3b0',m1:'#1f5a2e',m2:'#123d1f',gr:'#0d2a16',ed:'#7be36a',dash:'#174024',bk:'#6b4a2a',bh:'#a07a4a',bl:'#2e1d0d',sp:'#ff5f7e',sh:'#ffd1dc',sl:'#7a1f33',bpm:128,key:2},
 {sky:['#020b26','#0a3a6e','#1f8fbf'],sun:'#bff6ff',m1:'#0b3a5c',m2:'#072846',gr:'#04182e',ed:'#3fe0c5',dash:'#0a2846',bk:'#1d5fa8',bh:'#5aa8ff',bl:'#0a2550',sp:'#ffd23f',sh:'#fff3b0',sl:'#7a5a00',bpm:132,key:-1},
 {sky:['#3a1050','#ff7ac0','#ffd1ea'],sun:'#ffffff',m1:'#e85aa8',m2:'#c23a88',gr:'#5a1a4a',ed:'#ffd1ea',dash:'#7a2a64',bk:'#ff9ad5',bh:'#ffe0f2',bl:'#a8326e',sp:'#7be36a',sh:'#e0ffc8',sl:'#2a7d3a',bpm:138,key:4},
 {sky:['#4a2a0a','#c27a2a','#ffd27a'],sun:'#fff6d0',m1:'#a8642a',m2:'#7a4416',gr:'#4a2a10',ed:'#ffd27a',dash:'#5e3616',bk:'#d6a050',bh:'#f2cf8a',bl:'#6a4010',sp:'#5aa8ff',sh:'#cfe8ff',sl:'#1c4f80',bpm:142,key:1},
 {sky:['#0a0a1a','#2e2a4a','#6a6a8a'],sun:'#e8e4ff',m1:'#2a2840',m2:'#1a1830',gr:'#100f1e',ed:'#ffe45c',dash:'#24223a',bk:'#4a4870',bh:'#8a88b0',bl:'#16142a',sp:'#ffe45c',sh:'#fffbd0',sl:'#7a6a00',bpm:148,key:-4},
 {sky:['#000000','#120a2a','#2a0a3a'],sun:'#ff5fa2',m1:'#1a0a2a',m2:'#0e0618',gr:'#05020a',ed:'#3fe0c5',dash:'#140a24',bk:'#120a2a',bh:'#3fe0c5',bl:'#ff5fa2',sp:'#ff5fa2',sh:'#ffd1ea',sl:'#3fe0c5',bpm:152,key:0},
 {sky:['#000005','#0a0a30','#3a1a6a'],sun:'#ffd23f',m1:'#140a3a',m2:'#0a0626',gr:'#04021a',ed:'#ffd23f',dash:'#0e0a30',bk:'#3a2a8a',bh:'#8a7aff',bl:'#120a40',sp:'#ffd23f',sh:'#ffffff',sl:'#7a5a00',bpm:156,key:3}];
const built=LEVELS.map(l=>buildLevel(l.segs));
const CSS=`.hkc{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;width:100%}
.hks{width:100%;aspect-ratio:16/9;max-height:70vh}
.hud{position:absolute;top:10px;left:12px;right:12px;display:flex;gap:10px;align-items:center;color:#fff;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.35);pointer-events:none;z-index:2}
.prog{flex:1;height:14px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;position:relative}
.prog i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,var(--mint),var(--gold));border-radius:99px;width:0}
.prog s{position:absolute;top:0;bottom:0;width:3px;background:#fff;left:0}
.hud span{white-space:nowrap;font-size:15px}
.hud button{pointer-events:auto;min-height:38px;padding:0 12px;border-radius:11px;background:rgba(255,255,255,.18);color:#fff;font-size:15px}
.hud .flag{background:rgba(63,224,197,.35)}`;
SH.add({id:'huepfkomet',name:'Hüpfkomet',color:'#ff9548',tag:'12 Level · Raketenflug',
 desc:'Dein Komet rennt im Takt. Spring über Kristalle, flieg als Rakete durch Höhlen und schaff es bis ins Ziel.',
 help:'Springen: <kbd>Leertaste</kbd>, <kbd>↑</kbd>, Klick oder Tippen. Gedrückt halten heißt: immer wieder springen. Beim Raketenflug: gedrückt halten zum Steigen, loslassen zum Sinken. Übungsmodus: Fähnchen setzen mit <kbd>C</kbd>, letztes löschen mit <kbd>X</kbd>. Pause: <kbd>P</kbd>',
 boards:LEVELS.map((l,i)=>({id:'hk'+i,name:'Hüpfkomet: '+l.name})),
 art:`<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24124f"/><stop offset=".6" stop-color="#a8357a"/><stop offset="1" stop-color="#ff8a3d"/></linearGradient><radialGradient id="a1b" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#ffc06a"/><stop offset=".6" stop-color="#ff7a2f"/><stop offset="1" stop-color="#e2452a"/></radialGradient></defs><rect width="320" height="180" fill="url(#a1)"/><circle cx="240" cy="112" r="44" fill="#ffd27a"/><path d="M0 126 30 126 42 100 90 100 100 122 170 122 182 96 236 96 248 120 320 120 320 180 0 180Z" fill="#6b2a77"/><rect y="148" width="320" height="32" fill="#2a1550"/><rect y="148" width="320" height="3" fill="#9b6bff"/><g stroke="#0f5e5a" stroke-width="2" stroke-linejoin="round"><path d="M120 148 130 126 140 148Z" fill="#3fe0c5"/><path d="M140 148 150 126 160 148Z" fill="#3fe0c5"/><path d="M250 148 260 126 270 148Z" fill="#3fe0c5"/></g><rect x="190" y="124" width="24" height="24" rx="4" fill="#6a3fd1" stroke="#2b1260" stroke-width="2"/><path d="M40 92 8 84 12 94 0 98 14 102 8 110Z" fill="#ffd23f" opacity=".85"/><circle cx="62" cy="92" r="17" fill="url(#a1b)"/><ellipse cx="66" cy="88" rx="5" ry="6.5" fill="#fff"/><ellipse cx="74" cy="88" rx="4.5" ry="6" fill="#fff"/><circle cx="68" cy="89" r="2.6" fill="#2a1250"/><circle cx="75.5" cy="89" r="2.4" fill="#2a1250"/><path d="M66 98q5 4 10 0" stroke="#7a1f12" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
 mount(box,api){
  if(!document.getElementById('hkcss')){const st=document.createElement('style');st.id='hkcss';st.textContent=CSS;document.head.appendChild(st)}
  SH.diffBar(box,'huepfkomet',d=>{dif=d;ui();newRun(true)});
  box.insertAdjacentHTML('beforeend',`<div class="hkc"><div class="seg" id="hkl"></div><div class="seg" id="hkm"><button data-m="0">Normal</button><button data-m="1">Übung</button></div></div>
<div class="stage hks" id="hks" tabindex="0" aria-label="Spielfeld"><canvas id="hkc"></canvas>
<div class="hud"><span id="hka">Versuch 1</span><div class="prog"><i id="hkb"></i><s id="hkr"></s></div><span id="hkp">0 %</span><button class="flag" id="hkf" hidden>Fähnchen</button><button id="hkz" aria-label="Pause">II</button></div>
<div class="ov" id="hko" hidden><div><h3 id="hkt"></h3><p id="hkx"></p><div class="row" id="hkn"></div></div></div></div>`);
  const q=id=>box.querySelector('#'+id),stage=q('hks'),cv=q('hkc'),cx=cv.getContext('2d');
  let lvl=SH.store.get('lvl',0)|0;if(!LEVELS[lvl])lvl=0;
  let practice=false,W=0,H=0,S=1,DPR=1,state='ready',P,parts=[],trail=[],camY=0,deadT=0,attempts=1,acc=0,last=0,raf=0,held=false,buf=0,checks=[],sessBest=0,gone=false;
  const stars=Array.from({length:60},()=>[Math.random(),Math.random()*.55,Math.random()*2+.6,Math.random()*6]);
  const VH=360,GY=300,AU={timer:0,next:0,i:0};
  let dif=SH.getDiff('huepfkomet');const DF={l:.85,m:1,s:1.12};const spd=()=>LEVELS[lvl].speed*DF[dif];
  const bestOf=i=>SH.store.get('best'+i+(dif==='m'?'':dif),0),setBest=(i,v)=>SH.store.set('best'+i+(dif==='m'?'':dif),v);
  /* Musik */
  const mtof=m=>440*2**((m-69)/12);
  const BASS=[[45,0,45,57,0,45,52,0,45,0,45,57,0,52,55,0],[41,0,41,53,0,41,48,0,43,0,43,55,0,50,47,0]];
  const LEAD=[69,0,72,0,76,0,72,74,0,71,0,67,69,0,0,64];
  function sched(){const c=SH.ac();if(!c||!SH.sound)return;const TH=THEMES[lvl]||THEMES[0],sp=60/TH.bpm/4;
    while(AU.next<c.currentTime+.12){const t=AU.next-c.currentTime,s=AU.i%16,bar=(AU.i>>4)%4;
      if(s%4===0)SH.tone(150,.18,'sine',.45,45,t);if(s%4===2)SH.hiss(.1,.05,t,7000);
      const b=BASS[bar>>1][s];if(b)SH.tone(mtof(b+TH.key),sp*1.6,'square',.05,0,t);
      if(bar%2===1&&LEAD[s])SH.tone(mtof(LEAD[s]+TH.key),sp*1.4,'triangle',.06,0,t);
      AU.next+=sp;AU.i++}}
  function music(on){clearInterval(AU.timer);AU.timer=0;const c=SH.ac();if(on&&SH.sound&&c){AU.next=c.currentTime+.05;AU.i=0;AU.timer=setInterval(sched,25)}}
  /* Ablauf */
  function resize(){const r=stage.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*DPR|0;cv.height=H*DPR|0;S=H/VH;draw()}
  function fresh(){return{x:0,y:0,vy:0,g:true,m:'run',rot:0,sq:1}}
  function reset(){const c=practice&&checks.length?checks[checks.length-1]:null;P=c?{...c,rot:0,sq:1}:fresh();parts=[];trail=[];held=false;buf=0;if(!c)camY=0}
  function ui(){q('hkl').innerHTML=LEVELS.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===lvl}" title="${l.hint}">${i+1}. ${l.name} · ${bestOf(i)} %</button>`).join('');
    q('hkm').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m==='1')===practice));
    q('hkr').style.left=practice?'-9px':bestOf(lvl)+'%';q('hkf').hidden=!practice}
  function overlay(t,x,btns){q('hkt').textContent=t;q('hkx').textContent=x;const n=q('hkn');n.innerHTML='';for(const[l,fn,cls]of btns){const b=document.createElement('button');b.className=cls||'play';b.textContent=l;b.onclick=e=>{e.stopPropagation();SH.click();fn()};n.appendChild(b)}q('hko').hidden=false;setTimeout(()=>n.firstChild&&n.firstChild.focus({preventScroll:true}),30)}
  function newRun(full){checks=full?[]:checks;reset();if(full){attempts=1;sessBest=0}q('hka').textContent=practice?'Übung':'Versuch '+attempts;state='ready';music(false);
    overlay(`Level ${lvl+1}: ${LEVELS[lvl].name}`,practice?'Übungsmodus: Setz Fähnchen, dann startest du nach einem Fehler dort neu. Hier zählt kein Rekord.':'Tippe, klicke oder drück die Leertaste. Dann rennt dein Komet los!',[['Los geht’s!',start]]);hud();draw()}
  function start(){SH.ac();q('hko').hidden=true;state='play';last=performance.now();acc=0;music(true);stage.focus({preventScroll:true});loop()}
  function pause(){if(state!=='play')return;state='pause';music(false);held=false;
    const b=[['Weiter',resume],['Neu starten',()=>{newRun(true);start()},'ghost']];
    if(!practice&&sessBest>0)b.push([`Ergebnis eintragen (${sessBest} %)`,submit,'ghost']);
    overlay('Pause','Kurz durchatmen.',b)}
  function resume(){q('hko').hidden=true;state='play';last=performance.now();music(true);stage.focus({preventScroll:true});loop()}
  function submit(){const p=sessBest;state='ready';music(false);sessBest=0;
    api.finish({board:SH.bid('hk'+lvl,dif),boardName:'Hüpfkomet: '+LEVELS[lvl].name+' · '+SH.dname(dif),score:p*1000,label:p+' % geschafft',headline:'Gut gekämpft!',funken:Math.floor(p/10)},()=>{newRun(true);start()})}
  function pct(){return Math.max(0,Math.min(100,Math.floor(P.x/built[lvl].end*100)))}
  function hud(){const p=pct();q('hkb').style.width=p+'%';q('hkp').textContent=p+' %'}
  function burst(x,y,n,cols,spd){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(Math.random()*.7+.3)*spd;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v+spd*.3,life:.9,c:cols[i%cols.length],r:Math.random()*4+2})}}
  function flag(){if(state!=='play'||!practice)return;checks.push({x:P.x,y:P.y,vy:P.vy,g:P.g,m:P.m});SH.tone(990,.08,'triangle',.08,1480)}
  function unflag(){if(!practice||!checks.length)return;checks.pop();SH.tone(500,.08,'triangle',.06,300)}
  function win(){state='win';music(false);burst(P.x,P.y+60,70,['#3fe0c5','#ffd23f','#ff7a2f','#fff'],520);SH.jingle();
    if(practice){overlay('Übung geschafft!','Super! Traust du dich jetzt an den normalen Modus?',[['Normal spielen',()=>{practice=false;ui();newRun(true);start()}],['Nochmal üben',()=>{checks=[];newRun(true);start()},'ghost']]);return}
    setBest(lvl,100);ui();
    const next=lvl<LEVELS.length-1?['Nächstes Level',()=>{lvl++;SH.store.set('lvl',lvl);ui();newRun(true);start()}]:null;
    setTimeout(()=>api.finish({board:SH.bid('hk'+lvl,dif),boardName:'Hüpfkomet: '+LEVELS[lvl].name+' · '+SH.dname(dif),score:100000+(999-Math.min(999,attempts)),label:'Geschafft im '+attempts+'. Versuch',headline:'Geschafft!',funken:Math.round((30+lvl*12)*{l:.6,m:1,s:1.5}[dif])},()=>{newRun(true);start()},next),900)}
  function update(dt){
    const L=built[lvl];
    if(state==='play'){buf=Math.max(0,buf-dt);const wasG=P.g;P.jumped=0;P.pad=0;P.portal=0;
      const res=step(P,held||buf>0,L,dt,spd());
      if(P.jumped){buf=0;SH.tone(420,.12,'triangle',.1,820);P.sq=.75}
      if(P.pad)SH.tone(300,.25,'square',.07,1200);
      if(P.portal){SH.tone(P.portal==='fly'?500:900,.3,'sine',.12,P.portal==='fly'?1100:400);burst(P.x+15,P.y+15,24,P.portal==='fly'?['#3fe0c5','#fff']:['#ff9548','#fff'],300)}
      if(!wasG&&P.g&&P.m!=='fly')P.sq=1.25;
      P.rot=P.m==='fly'?Math.max(-.6,Math.min(.6,-P.vy/700)):(P.g?P.rot*.8:Math.max(-.5,Math.min(.5,-P.vy/2000)));
      if(Math.random()<(P.m==='fly'?1:.7))trail.push({x:P.x+(P.m==='fly'?-4:6),y:P.y+(P.m==='fly'?9:15)+(Math.random()-.5)*10,life:.45,k:Math.random()<.5?0:1});
      const p=pct();if(!practice&&p>sessBest)sessBest=p;
      if(res==='dead'){state='dead';deadT=.75;SH.tone(220,.35,'sawtooth',.12,50);SH.hiss(.3,.25);music(false);burst(P.x+15,P.y+15,30,['#ff7a2f','#ffd23f','#fff'],380);
        if(!practice&&p>bestOf(lvl)){setBest(lvl,p);ui()}}
      if(res==='win')win();
      hud()}
    if(state==='dead'){deadT-=dt;if(deadT<=0){if(!practice)attempts++;reset();q('hka').textContent=practice?'Übung':'Versuch '+attempts;state='play';music(true);hud()}}
    P.sq+=(1-P.sq)*Math.min(1,dt*12);
    for(const t of trail)t.life-=dt;trail=trail.filter(t=>t.life>0);
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=900*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);
    const ty=Math.max(0,P.y-150);camY+=(ty-camY)*Math.min(1,dt*6)}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const d=Math.min(.1,(now-last)/1000);last=now;acc+=d;while(acc>=1/120){update(1/120);acc-=1/120}draw();if(state==='play'||state==='dead'||parts.length)raf=requestAnimationFrame(f)})}
  /* Zeichnen */
  function layer(c,camX,par,col,base,amp,wl){c.fillStyle=col;c.beginPath();const gy=(GY+camY*par*2)*S;c.moveTo(0,H);
    for(let x=0;x<=W+20;x+=20){const wx=x/S+camX*par,h=base+amp*Math.round(Math.sin(wx/wl)*2+Math.sin(wx/(wl*.37))*.8)/2;c.lineTo(x,gy-h*S)}c.lineTo(W,H);c.fill()}
  function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
  function draw(){if(!W||!P)return;const L=built[lvl],TH=THEMES[lvl]||THEMES[0],vw=W/S,camX=P.x-vw*.28,c=cx,tt=performance.now()/1000,sk=SH.skin();
    c.setTransform(DPR,0,0,DPR,0,0);
    const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,TH.sky[0]);sky.addColorStop(.55,TH.sky[1]);sky.addColorStop(1,TH.sky[2]);c.fillStyle=sky;c.fillRect(0,0,W,H);
    c.fillStyle='#fff';for(const s of stars){c.globalAlpha=.4+.4*Math.sin(tt*1.5+s[3]);c.beginPath();c.arc(((s[0]*W-camX*S*.05)%W+W)%W,s[1]*H,s[2],0,7);c.fill()}c.globalAlpha=1;
    c.fillStyle=TH.sun;c.beginPath();c.arc(W*.72,(GY-70+camY*.3)*S,62*S,0,7);c.fill();
    layer(c,camX,.15,TH.m1,110,48,170);layer(c,camX,.4,TH.m2,62,30,95);
    c.setTransform(S*DPR,0,0,S*DPR,0,0);c.translate(-camX,GY+camY);
    const x0=camX-60,x1=camX+vw+60;
    for(const z of L.zones){if(z[1]<x0||z[0]>x1)continue;c.fillStyle='rgba(20,8,48,.55)';c.fillRect(z[0],-L.ceil,z[1]-z[0],L.ceil);c.fillStyle=TH.gr;c.fillRect(z[0],-L.ceil-400,z[1]-z[0],400);c.fillStyle='#3fe0c5';c.fillRect(z[0],-L.ceil-4,z[1]-z[0],4)}
    c.fillStyle=TH.gr;c.fillRect(x0,0,x1-x0,VH);c.fillStyle=TH.ed;c.fillRect(x0,0,x1-x0,4);
    c.fillStyle=TH.dash;for(let gx=Math.floor(x0/T)*T;gx<x1;gx+=T)c.fillRect(gx+8,16,22,5);
    const ex=L.end;if(ex>x0-100&&ex<x1+100){for(let i=0;i<10;i++){c.fillStyle=i%2?'#fff':'#3fe0c5';c.fillRect(ex,-i*30-30,14,30)}c.fillStyle='rgba(63,224,197,.25)';c.fillRect(ex+14,-300,60,300)}
    for(const pq of L.portals){if(pq.x<x0||pq.x>x1)continue;const col=pq.t==='fly'?'#3fe0c5':'#ff9548';c.save();c.shadowColor=col;c.shadowBlur=18;c.strokeStyle=col;c.lineWidth=6;c.beginPath();c.ellipse(pq.x,-L.ceil/2+ (pq.t==='fly'?0:0),16,L.ceil/2-6,0,0,7);c.stroke();c.restore();c.fillStyle=col;c.globalAlpha=.18;c.beginPath();c.ellipse(pq.x,-L.ceil/2,16,L.ceil/2-6,0,0,7);c.fill();c.globalAlpha=1}
    for(const b of L.blocks){if(b.x>x1||b.x+T<x0)continue;const y=-(b.y+T);c.fillStyle=TH.bk;rr(c,b.x+1,y+1,T-2,T-2,6);c.fill();c.fillStyle=TH.bh;c.beginPath();c.moveTo(b.x+5,y+5);c.lineTo(b.x+T-6,y+5);c.lineTo(b.x+5,y+T-8);c.fill();c.strokeStyle=TH.bl;c.lineWidth=3;rr(c,b.x+1.5,y+1.5,T-3,T-3,6);c.stroke()}
    for(const s of L.spikes){if(s.x>x1||s.x+T<x0)continue;const y=-s.y;c.beginPath();c.moveTo(s.x+4,y);c.lineTo(s.x+20,y-36);c.lineTo(s.x+36,y);c.closePath();c.fillStyle=TH.sp;c.fill();c.beginPath();c.moveTo(s.x+4,y);c.lineTo(s.x+20,y-36);c.lineTo(s.x+20,y);c.fillStyle=TH.sh;c.fill();c.beginPath();c.moveTo(s.x+4,y);c.lineTo(s.x+20,y-36);c.lineTo(s.x+36,y);c.closePath();c.strokeStyle=TH.sl;c.lineWidth=2.5;c.lineJoin='round';c.stroke()}
    for(const d of L.pads){if(d.x>x1||d.x+T<x0)continue;const y=-d.y;c.fillStyle='rgba(255,210,63,.3)';c.beginPath();c.ellipse(d.x+20,y-6,22,16,0,0,7);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.ellipse(d.x+20,y,15,10,0,Math.PI,0);c.fill()}
    for(const k of checks){if(k.x<x0||k.x>x1)continue;c.fillStyle='#3fe0c5';c.beginPath();c.moveTo(k.x+15,-k.y-48);c.lineTo(k.x+24,-k.y-38);c.lineTo(k.x+15,-k.y-28);c.lineTo(k.x+6,-k.y-38);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}
    for(const t of trail){c.globalAlpha=t.life/.45;c.fillStyle=SH.trailCol(sk,tt,t.life>.25?0:1);c.beginPath();c.arc(t.x,-t.y,7*t.life/.45+1,0,7);c.fill()}c.globalAlpha=1;
    if(state!=='dead'){c.save();c.translate(P.x+15,-P.y-15);c.rotate(P.rot);
      if(P.m==='fly'){const fl=8+Math.random()*8;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-20,8);c.lineTo(-20-fl,12);c.lineTo(-20,16);c.fill();
        c.fillStyle=SH.skinCols(sk,tt)[2];rr(c,-22,4,44,14,7);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.fillRect(-14,7,22,3);c.fillStyle='#ff5f7e';c.beginPath();c.moveTo(-18,4);c.lineTo(-24,-6);c.lineTo(-10,4);c.fill()}
      c.scale(2-P.sq,P.sq);SH.hero(c,0,P.m==='fly'?-4:0,15,sk,{t:tt,look:[1,Math.max(-1,Math.min(1,-P.vy/600))]});c.restore()}
    for(const p of parts){c.globalAlpha=Math.max(0,p.life/.9);c.fillStyle=p.c;c.beginPath();c.arc(p.x,-p.y,p.r,0,7);c.fill()}c.globalAlpha=1}
  /* Eingabe */
  function press(){if(state==='ready'){start();return}if(state==='play'){held=true;buf=.12}}
  const release=()=>{held=false};
  stage.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.target.closest('.ov'))return;e.preventDefault();press()});
  window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  q('hko').addEventListener('pointerdown',e=>e.stopPropagation());
  q('hkz').onclick=e=>{e.stopPropagation();state==='pause'?resume():pause()};
  q('hkf').onclick=e=>{e.stopPropagation();flag()};
  q('hkl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SH.click();lvl=+b.dataset.i;SH.store.set('lvl',lvl);ui();newRun(true)});
  q('hkm').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SH.click();practice=b.dataset.m==='1';ui();newRun(true)});
  const ro=new ResizeObserver(resize);ro.observe(stage);
  ui();resize();newRun(true);
  return{
    key(e,down){const j=e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW';
      if(!down){if(j)release();return}
      if(j){if(e.target.tagName==='BUTTON'&&state!=='play'&&!stage.contains(e.target))return;e.preventDefault();if(!e.repeat)press()}
      else if(e.code==='KeyP'||e.code==='Escape'){state==='pause'?resume():pause()}
      else if(e.code==='KeyC')flag();else if(e.code==='KeyX')unflag()},
    pause,sound(on){music(on&&state==='play')},
    stop(){gone=true;cancelAnimationFrame(raf);music(false);ro.disconnect();window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release)}};
 }});
}
