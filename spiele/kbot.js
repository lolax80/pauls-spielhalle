/* Kommando-Bot: Befehls-Blöcke zusammenstecken und einen Roboter durch Level führen */
{
/*SIM*/
const DX=[1,0,-1,0],DY=[0,1,0,-1];
const rep=(n,...c)=>({t:'rep',n,c});
const LV=[
 {name:'Erste Schritte',rows:['S.*..*G'],sol:[rep(6,'F')],tip:'Wiederhole 6 mal: Vor.'},
 {name:'Um die Ecke',rows:['S.*..','####.','....G'.replace('....G','####G')],sol:[rep(4,'F'),'R',rep(2,'F')],tip:'Vor, bis zur Ecke. Dann rechts abbiegen.'},
 {name:'Treppe',rows:['S.###','.*.##','##*.#','###*.','####G'],sol:[rep(4,'F','R','F','L')],tip:'Eine Treppenstufe ist: Vor, Rechts, Vor, Links. Das wiederholst du.'},
 {name:'Der Ring',rows:['S...*','G###.','.###.','.###.','*...*'],sol:[rep(3,rep(4,'F'),'R'),rep(3,'F')],jump:0,tip:'Vier Schritte vor und rechts abbiegen. Das gleich dreimal. Dann noch drei vor.'},
 {name:'Loch im Weg',rows:['S*o*o*G'],sol:['F',rep(2,'J'),'F'],jump:1,tip:'Mit dem Sprung geht es über ein Loch (zwei Felder weit).'},
 {name:'Sprung und Kurve',rows:['S.o.*','####.','####G'],sol:['F','J','F','R',rep(2,'F')],jump:1,tip:'Vor, Sprung, Vor, dann rechts und zweimal vor.'},
 {name:'Die Schlange',rows:['S....','####.','.....','.####','....G'],sol:[rep(4,'F'),'R',rep(2,'F'),'R',rep(4,'F'),'L',rep(2,'F'),'L',rep(4,'F')],tip:'Vier vor, rechts, zwei vor, rechts, vier vor, links, zwei vor, links, vier vor.'},
 {name:'Sprungtreppe',rows:['SoX####','##XoX##','####XoX','######G'],sol:[rep(3,'J','R','F','L')],jump:1,tip:'Sprung, Rechts, Vor, Links. Das wiederholst du dreimal.'},
 {name:'Labyrinth',rows:['S..#*..','##.#.#.','##*..#o','######.','######.','######G'],sol:[rep(2,'F'),'R',rep(2,'F'),'L',rep(2,'F'),'L',rep(2,'F'),'R',rep(2,'F'),'R','F','J',rep(2,'F')],jump:1,tip:'Folge dem Gang. Vor dem Loch benutzt du den Sprung.'}
];
function parse(L){const rows=L.rows.map(r=>r.replace(/X/g,'.'));const h=rows.length,w=rows[0].length,g=[],cr=new Set();let sx=0,sy=0,gx=0,gy=0;
  for(let y=0;y<h;y++){g.push([]);for(let x=0;x<w;x++){let c=rows[y][x]||'#';if(c==='S'){sx=x;sy=y;c='.'}else if(c==='G'){gx=x;gy=y;c='.'}else if(c==='*'){cr.add(x+','+y);c='.'}g[y].push(c)}}
  return{...L,w,h,g,cr,sx,sy,gx,gy,d0:0}}
function flat(nodes,out,ids){for(const n of nodes){if(typeof n==='string'){out.push({op:n,id:n.id||0})}else if(n.t==='rep'){for(let i=0;i<n.n;i++){flat(n.c,out)}}else out.push({op:n.t,id:n.id})}return out}
function size(nodes){let s=0;for(const n of nodes){s++;if(n&&n.c)s+=size(n.c)}return s}
function sim(L,ops){const g=L.g;let x=L.sx,y=L.sy,d=L.d0;const got=new Set(),steps=[];let won=false,fell=false;
  const cell=(cx,cy)=>cy<0||cy>=L.h||cx<0||cx>=L.w?'#':g[cy][cx];
  for(const o of ops){let k='ok';
    if(o.op==='L'){d=(d+3)%4}else if(o.op==='R'){d=(d+1)%4}
    else if(o.op==='F'||o.op==='J'){const n=o.op==='J'?2:1,nx=x+DX[d]*n,ny=y+DY[d]*n,c=cell(nx,ny);
      if(c==='#'||(o.op==='J'&&cell(x+DX[d],y+DY[d])==='#')){k='bump'}else{x=nx;y=ny;if(c==='o'){fell=true;k='fall'}}}
    const key=x+','+y;let cr=null;if(!fell&&L.cr.has(key)&&!got.has(key)){got.add(key);cr=key}
    steps.push({x,y,d,id:o.id,k,cr,op:o.op});
    if(fell)break;
    if(x===L.gx&&y===L.gy&&got.size===L.cr.size){won=true;break}}
  return{steps,won,fell,got:got.size,total:L.cr.size}}
/*ENDSIM*/

SH.add({id:'kbot',name:'Kommando-Bot',color:'#5ad1ff',tag:'Programmieren',
 desc:'Steck Befehls-Blöcke zusammen und bring deinen Roboter ans Ziel. Sammle alle Kristalle und spring über Löcher.',
 help:'Tippe unten auf Befehle, um sie ins Programm zu legen. „Wiederhole“ ist eine Schleife: Tippe sie an, dann kommen neue Blöcke hinein. Mit − und + stellst du ein, wie oft sie läuft. Tippe auf einen Block, um ihn zu entfernen. Dann ▶ Start. Weniger Blöcke geben mehr Sterne.',
 boards:LV.map((l,i)=>({id:'kb'+i,name:'Kommando-Bot: '+l.name})),
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#102a44"/><g fill="#1c4b7a"><rect x="20" y="30" width="60" height="60" rx="8"/><rect x="88" y="30" width="60" height="60" rx="8"/><rect x="156" y="30" width="60" height="60" rx="8"/><rect x="224" y="30" width="60" height="60" rx="8"/><rect x="20" y="98" width="60" height="60" rx="8"/><rect x="224" y="98" width="60" height="60" rx="8"/></g><rect x="92" y="102" width="50" height="22" rx="6" fill="#ffd23f"/><rect x="146" y="102" width="50" height="22" rx="6" fill="#3fe0c5"/><rect x="92" y="128" width="50" height="22" rx="6" fill="#ff8a3d"/><rect x="146" y="128" width="50" height="22" rx="6" fill="#c58bff"/><rect x="36" y="38" width="28" height="26" rx="7" fill="#9aa9c4"/><rect x="40" y="44" width="20" height="9" rx="3" fill="#0d1126"/><circle cx="46" cy="48" r="2.5" fill="#5ad1ff"/><circle cx="54" cy="48" r="2.5" fill="#5ad1ff"/><path d="M172 44l12 14-12 14-12-14z" fill="#3fe0c5"/><circle cx="254" cy="60" r="16" fill="none" stroke="#ffd23f" stroke-width="5"/></svg>',
 mount(box,api){
  if(!document.getElementById('kbcss')){const st=document.createElement('style');st.id='kbcss';st.textContent=`
.kb{width:100%;max-width:1060px;margin:0 auto;display:flex;flex-direction:column;gap:12px}
.kbtop{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.kbl{display:flex;gap:6px;flex-wrap:wrap}.kbl button{min-height:40px;min-width:46px;padding:0 10px;background:var(--panel);color:var(--soft);box-shadow:inset 0 0 0 1px var(--line);font-size:15px;line-height:1.1}
.kbl button.on{background:#fff;color:#1a1033}.kbl button small{display:block;font-size:10px;letter-spacing:1px;color:#e0a800}
.kbmain{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr);gap:14px;align-items:start}
@media(max-width:820px){.kbmain{grid-template-columns:1fr}}
.kbs .stage{margin:0 auto}
.kbside{display:flex;flex-direction:column;gap:10px}
.kbinfo{display:flex;gap:14px;flex-wrap:wrap;color:var(--soft);font-weight:800;font-size:15px}.kbinfo b{color:var(--ink)}
.kbpal{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px}
.kbpal button{min-height:58px;display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#1a1033;border-radius:14px;box-shadow:0 4px 0 rgba(0,0,0,.28)}
.kbpal button i{font-style:normal;font-size:22px;line-height:1}
.kbpal [data-add=F]{background:#ffd23f}.kbpal [data-add=L]{background:#3fe0c5}.kbpal [data-add=R]{background:#ff9ad5}.kbpal [data-add=J]{background:#ff8a3d}.kbpal [data-add=rep]{background:#c58bff}
.kbprog{background:rgba(255,255,255,.05);border-radius:16px;padding:10px;min-height:150px;max-height:340px;overflow:auto;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:6px}
.kbprog .ph{color:var(--soft);text-align:center;padding:24px 6px}
.blk{border-radius:12px;padding:8px 12px;font-weight:900;color:#1a1033;display:flex;gap:8px;align-items:center;min-height:42px;cursor:pointer}
.blk.F{background:#ffd23f}.blk.L{background:#3fe0c5}.blk.R{background:#ff9ad5}.blk.J{background:#ff8a3d}
.blk.cur{outline:4px solid #fff;box-shadow:0 0 18px #fff}
.blk.rep{background:#c58bff;flex-direction:column;align-items:stretch;gap:6px;cursor:default}
.blk .rh{display:flex;gap:8px;align-items:center;cursor:pointer}.blk .rh span{flex:1}.blk .rh button{min-height:34px;min-width:34px;padding:0;background:rgba(255,255,255,.55);color:#1a1033;border-radius:10px}
.blk.rep.tg{box-shadow:0 0 0 3px #fff}
.blk .rc{display:flex;flex-direction:column;gap:6px;background:rgba(255,255,255,.28);border-radius:10px;padding:6px;min-height:36px}.blk .rc .ph{color:#3d1d6b;font-size:13px;padding:6px;text-align:center;font-weight:700}
.kbbtn{display:flex;gap:8px;flex-wrap:wrap}.kbbtn .play{flex:2;min-width:120px}.kbbtn .ghost{flex:1}
`;document.head.appendChild(st)}
  box.insertAdjacentHTML('beforeend','<div class="kb"><div class="kbtop"><span id="kbd"></span><div class="kbl" id="kbl"></div></div><div class="kbmain"><div class="kbs" id="kbs"></div><div class="kbside"><div class="kbinfo" id="kbi"></div><div class="kbprog" id="kbp"></div><div class="kbpal" id="kbpal"></div><div class="kbbtn"><button class="play" id="kbgo">▶ Start</button><button class="ghost" id="kbundo">↶</button><button class="ghost" id="kbclr">Leeren</button><button class="ghost" id="kbtip" hidden>Tipp</button></div></div></div></div>');
  const q=id=>box.querySelector('#'+id),s=SH.stage(q('kbs'),480,480,{vh:58}),c=s.c;
  let dif=SH.getDiff('kbot'),lvl=0,L,prog,tgt,hist,uid,mode,run,gone=false,raf=0,pose,tpar,limit;
  const store=()=>SH.store.get('kbot.'+dif,{});
  const stars=i=>(store()[i]|0);
  function chips(){q('kbl').innerHTML=LV.map((l,i)=>`<button data-l="${i}" class="${i===lvl?'on':''}" aria-label="Level ${i+1}: ${l.name}">${i+1}<small>${'★'.repeat(stars(i))||'&nbsp;'}</small></button>`).join('')}
  function load(i){lvl=Math.max(0,Math.min(LV.length-1,i));L=parse(LV[lvl]);prog=[];tgt=null;hist=[];uid=1;mode='edit';run=null;tpar=size(LV[lvl].sol);
    const fl=flat(LV[lvl].sol,[]).length;limit={l:Math.max(fl,Math.ceil(tpar*3)),m:Math.max(lvl<2?fl:0,tpar+2,Math.ceil((fl+tpar)/2)),s:Math.ceil(tpar*1.5)}[dif];if(L.jump===undefined)L.jump=0;
    pose={x:L.sx,y:L.sy,a:L.d0*90,sc:1,sh:0};s.hide();chips();pal();draw0();info();renderProg();q('kbgo').textContent='▶ Start';q('kbtip').hidden=false;
    s.show('Level '+(lvl+1)+': '+L.name,'Bring den Roboter zur Flagge'+(L.cr.size?' und sammle alle '+L.cr.size+' Kristalle':'')+'. Du hast höchstens '+limit+' Blöcke.'+(limit<fl?' Das sind weniger als Schritte, darum brauchst du 🔁 Wiederhole. Tippe auf „Tipp“, wenn du nicht weiterkommst.':' Du schaffst es auch ganz ohne Schleife.'),[['Los geht’s',()=>s.hide()]])}
  function pal(){q('kbpal').innerHTML=[['F','⬆','Vor'],['L','↺','Links'],['R','↻','Rechts']].concat(LV[lvl].jump?[['J','⤴','Sprung']]:[]).concat([['rep','🔁','Wiederhole']]).map(([k,i,n])=>`<button data-add="${k}"><i>${i}</i>${n}</button>`).join('')}
  function info(){q('kbi').innerHTML=`<span>Blöcke <b>${size(prog)}/${limit}</b></span><span>Kristalle <b>${run?run.got:0}/${L.cr.size}</b></span><span>Bestmarke <b>${tpar}</b></span>`}
  function findInfo(){const m=new Map();(function w(arr,par,dep){for(const n of arr){m.set(n.id,{n,arr,par,dep});if(n.t==='rep')w(n.c,n,dep+1)}})(prog,null,0);return m}
  const IC={F:'⬆ Vor',L:'↺ Links',R:'↻ Rechts',J:'⤴ Sprung'};
  function html(arr){return arr.map(n=>n.t==='rep'?`<div class="blk rep ${tgt===n?'tg':''}" data-id="${n.id}"><div class="rh" data-h="${n.id}"><span>🔁 Wiederhole</span><button data-m="-" data-id="${n.id}" aria-label="weniger">−</button><b>${n.n}×</b><button data-m="+" data-id="${n.id}" aria-label="mehr">+</button><button data-x="${n.id}" aria-label="Schleife löschen">✕</button></div><div class="rc">${n.c.length?html(n.c):'<div class="ph">'+(tgt===n?'Tippe unten einen Befehl':'Hier tippen, dann Befehl wählen')+'</div>'}</div></div>`:`<div class="blk ${n.t}" data-id="${n.id}">${IC[n.t]}</div>`).join('')}
  function renderProg(){q('kbp').innerHTML=prog.length?html(prog):'<div class="ph">Tippe unten auf Befehle,<br>um dein Programm zu bauen.</div>'}
  function add(t){if(mode!=='edit'){return}
    if(size(prog)>=limit){SH.tone(240,.1,'sine',.08);toastMsg('Mehr als '+limit+' Blöcke gehen nicht. Nimm eine Schleife!');return}
    const m=findInfo(),arr=tgt&&m.has(tgt.id)?tgt.c:prog,dep=tgt&&m.has(tgt.id)?m.get(tgt.id).dep+1:0;
    if(t==='rep'&&dep>=2){toastMsg('Schleifen in Schleifen gehen nur eine Ebene tief.');return}
    const n=t==='rep'?{t:'rep',n:2,c:[],id:uid++}:{t,id:uid++};arr.push(n);hist.push({arr,n});if(n.t==='rep')tgt=n;SH.tone(520,.05,'triangle',.06);renderProg();info()}
  function toastMsg(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
  q('kbpal').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)add(b.dataset.add)});
  q('kbp').addEventListener('click',e=>{if(mode!=='edit')return;const m=findInfo();
    const mb=e.target.closest('[data-m]'),xb=e.target.closest('[data-x]'),hd=e.target.closest('[data-h]'),bl=e.target.closest('.blk');
    if(mb){const o=m.get(+mb.dataset.id);o.n.n=Math.max(2,Math.min(9,o.n.n+(mb.dataset.m==='+'?1:-1)));renderProg();return}
    if(xb){const o=m.get(+xb.dataset.x);o.arr.splice(o.arr.indexOf(o.n),1);if(tgt===o.n||!m.has(tgt&&tgt.id))tgt=null;renderProg();info();return}
    if(hd){const o=m.get(+hd.dataset.h);tgt=tgt===o.n?null:o.n;SH.click();renderProg();return}
    if(bl&&!bl.classList.contains('rep')){const o=m.get(+bl.dataset.id);o.arr.splice(o.arr.indexOf(o.n),1);renderProg();info()}});
  q('kbundo').onclick=()=>{if(mode!=='edit')return;const h=hist.pop();if(!h)return;const i=h.arr.indexOf(h.n);if(i>=0)h.arr.splice(i,1);if(tgt===h.n)tgt=null;SH.click();renderProg();info()};
  q('kbclr').onclick=()=>{if(mode!=='edit')return;prog=[];tgt=null;hist=[];SH.click();renderProg();info()};
  q('kbtip').onclick=()=>{SH.click();s.show('Tipp',LV[lvl].tip||'',[['Weiter',()=>s.hide()]])};
  q('kbl').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){SH.click();load(+b.dataset.l)}});
  function reset(){mode='edit';run=null;pose={x:L.sx,y:L.sy,a:L.d0*90,sc:1,sh:0};q('kbgo').textContent='▶ Start';document.querySelectorAll('.blk.cur').forEach(x=>x.classList.remove('cur'));info();draw0()}
  q('kbgo').onclick=()=>{SH.click();if(mode==='run'){reset();return}
    if(!prog.length){toastMsg('Leg erst ein paar Blöcke ins Programm.');return}
    const ops=flat(prog,[]);if(!ops.length){toastMsg('Die Schleife ist noch leer.');return}
    const r=sim(L,ops);run={r,i:-1,t0:performance.now(),got:0,from:{x:L.sx,y:L.sy,a:L.d0*90},coll:new Set()};mode='run';q('kbgo').textContent='■ Stopp';s.hide();info();loop()};
  /* Zeichnen */
  const TH=[['#2a2060','#33297a','#5b4aa8'],['#1c3d5e','#235078','#3f7aa8'],['#2a4a2a','#335c33','#58a24f']][0];
  function geo(){const T=Math.floor(440/Math.max(L.w,L.h)),ox=Math.round((480-T*L.w)/2),oy=Math.round((480-T*L.h)/2);return{T,ox,oy}}
  function draw0(){drawNow(performance.now()/1000)}
  function drawNow(t){if(!L)return;s.begin();c.clearRect(0,0,480,480);const g=geo(),T=g.T;
    const bg=c.createLinearGradient(0,0,0,480);bg.addColorStop(0,'#0f1d3a');bg.addColorStop(1,'#1b1450');c.fillStyle=bg;c.fillRect(0,0,480,480);
    for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const ch=L.g[y][x],px=g.ox+x*T,py=g.oy+y*T;
      if(ch==='#'){continue}
      if(ch==='o'){c.fillStyle='#0a0820';c.beginPath();c.ellipse(px+T/2,py+T/2,T*.42,T*.38,0,0,7);c.fill();c.strokeStyle='#6a5cc0';c.lineWidth=T*.07;c.stroke();const gr=c.createRadialGradient(px+T/2,py+T/2,2,px+T/2,py+T/2,T*.4);gr.addColorStop(0,'rgba(90,209,255,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.fill();continue}
      c.fillStyle=(x+y)&1?TH[0]:TH[1];c.beginPath();c.roundRect?c.roundRect(px+1.5,py+1.5,T-3,T-3,T*.14):c.rect(px+1.5,py+1.5,T-3,T-3);c.fill();
      c.fillStyle='rgba(255,255,255,.07)';c.fillRect(px+T*.12,py+T*.1,T*.76,T*.07)}
    for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){if(L.g[y][x]!=='#')continue;const px=g.ox+x*T,py=g.oy+y*T;
      c.fillStyle='#3a2f78';c.beginPath();c.roundRect?c.roundRect(px+2,py+T*.2,T-4,T*.78,T*.14):c.rect(px+2,py+T*.2,T-4,T*.78);c.fill();
      c.fillStyle=TH[2];c.beginPath();c.roundRect?c.roundRect(px+2,py+T*.04,T-4,T*.7,T*.14):c.rect(px+2,py+T*.04,T-4,T*.7);c.fill();
      c.fillStyle='rgba(255,255,255,.18)';c.fillRect(px+T*.16,py+T*.12,T*.5,T*.08)}
    /* Ziel */
    {const px=g.ox+L.gx*T+T/2,py=g.oy+L.gy*T+T/2,open=!run||true;c.save();c.translate(px,py);c.strokeStyle='#ffd23f';c.lineWidth=T*.08;c.setLineDash([T*.18,T*.12]);c.rotate(t*.8);c.beginPath();c.arc(0,0,T*.36,0,7);c.stroke();c.restore();
      c.fillStyle='#ffd23f';c.beginPath();c.moveTo(px-T*.06,py-T*.3);c.lineTo(px+T*.3,py-T*.16);c.lineTo(px-T*.06,py-T*.02);c.fill();c.fillRect(px-T*.1,py-T*.3,T*.05,T*.55)}
    /* Kristalle */
    for(const k of L.cr){if(run&&run.coll.has(k))continue;const[x,y]=k.split(',').map(Number),px=g.ox+x*T+T/2,py=g.oy+y*T+T/2+Math.sin(t*3+x)*T*.04,w=T*.2;c.fillStyle='#3fe0c5';c.beginPath();c.moveTo(px,py-w*1.4);c.lineTo(px+w,py);c.lineTo(px,py+w*1.4);c.lineTo(px-w,py);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(px,py-w*1.4);c.lineTo(px+w,py);c.lineTo(px,py);c.closePath();c.fill()}
    /* Roboter */
    const p=pose,cx=g.ox+p.x*T+T/2,cy=g.oy+p.y*T+T/2+(p.sh?Math.sin(t*40)*T*.04:0);
    c.save();c.translate(cx,cy);c.scale(p.sc,p.sc);
    c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,T*.3,T*.3,T*.1,0,0,7);c.fill();
    SH.hero(c,0,-T*.04,T*.34,SH.skin(),{t,look:[Math.cos(p.a*Math.PI/180),Math.sin(p.a*Math.PI/180)],blink:(t%4)<.1,sad:mode==='fail'});
    c.rotate(p.a*Math.PI/180);c.fillStyle='#fff';c.beginPath();c.moveTo(T*.46,0);c.lineTo(T*.36,-T*.09);c.lineTo(T*.36,T*.09);c.closePath();c.fill();c.restore()}
  const lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  const DUR={l:520,m:380,s:280};
  function angTo(a,b){let d=((b-a)%360+540)%360-180;return a+d}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;
    if(mode==='run'){const dur=DUR[dif],R=run.r;let i=Math.floor((now-run.t0)/dur);
      if(i>=R.steps.length){finishRun();}
      else{const st=R.steps[i],prev=i?R.steps[i-1]:{x:L.sx,y:L.sy,d:L.d0},k=ease(Math.min(1,((now-run.t0)-i*dur)/dur*1.15));
        if(run.i!==i){run.i=i;document.querySelectorAll('.blk.cur').forEach(x=>x.classList.remove('cur'));const el=q('kbp').querySelector('.blk[data-id="'+st.id+'"]');if(el)el.classList.add('cur');
          if(st.k==='bump')SH.tone(180,.12,'square',.08);else if(st.op==='J')SH.tone(600,.15,'triangle',.1,900);else if(st.op==='F')SH.tone(380,.06,'triangle',.06);else SH.tone(480,.05,'sine',.05);
          if(st.cr){run.coll.add(st.cr);run.got=run.coll.size;SH.tone(880,.1,'triangle',.1,1320);info()}}
        const bump=st.k==='bump';
        pose.x=bump?prev.x+(Math.sin(k*Math.PI)*.12)*DXs(st.d):lerp(prev.x,st.x,k);pose.y=bump?prev.y+(Math.sin(k*Math.PI)*.12)*DYs(st.d):lerp(prev.y,st.y,k);
        pose.a=lerp(prev.d*90,angTo(prev.d*90,st.d*90),k);
        if(st.op==='J')pose.y-=Math.sin(k*Math.PI)*.0;pose.sc=st.k==='fall'?Math.max(.05,1-k):1;pose.sh=bump?1:0;
        if(st.op==='J')pose.sc=1+Math.sin(k*Math.PI)*.35}}
    drawNow(now/1000);raf=requestAnimationFrame(f)})}
  const DXs=d=>DX[d],DYs=d=>DY[d];
  function finishRun(){const R=run.r,last=R.steps[R.steps.length-1]||{x:L.sx,y:L.sy,d:L.d0};pose.x=last.x;pose.y=last.y;pose.a=last.d*90;pose.sh=0;
    const blocks=size(prog);
    if(R.won){mode='done';SH.jingle();const st=blocks<=tpar?3:blocks<=tpar+2?2:1,o=store();if((o[lvl]|0)<st){o[lvl]=st;SH.store.set('kbot.'+dif,o)}chips();
      const fk=Math.round((8+lvl*3)*st/3*{l:.6,m:1,s:1.5}[dif]),nxt=lvl<LV.length-1;
      api.finish({board:SH.bid('kb'+lvl,dif),boardName:'Kommando-Bot: '+L.name+' · '+SH.dname(dif),score:Math.max(1,1000-blocks*20),label:blocks+' Blöcke · '+'★'.repeat(st),headline:st===3?'Perfekt programmiert!':st===2?'Sehr gut!':'Geschafft!',funken:fk},()=>load(lvl),nxt?['Nächstes Level',()=>load(lvl+1)]:null);reset();mode='edit';}
    else{mode='fail';const msg=R.fell?'Platsch! Der Roboter ist in ein Loch gefallen. Spring mit dem Sprung-Block darüber.':R.got<R.total?'Noch nicht fertig: Es fehlen '+(R.total-R.got)+' Kristalle.':'Der Roboter ist noch nicht an der Flagge.';
      s.show(R.fell?'Oh nein!':'Fast!',msg,[['Nochmal versuchen',()=>{reset();s.hide()}]]);reset();}}
  SH.diffBar(q('kbd'),'kbot',d=>{dif=d;load(lvl)});
  load(0);loop();
  return{stop(){gone=true;cancelAnimationFrame(raf);s.ro&&s.ro.disconnect()},pause(){},sound(){}};
 }});
}
