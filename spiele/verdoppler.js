/* Verdoppler: Zahlen schieben und verdoppeln */
SH.add({id:'verdoppler',name:'Verdoppler',color:'#ffd23f',
 desc:'Schieb die Zahlenkristalle. Gleiche Zahlen verschmelzen und verdoppeln sich. Schaffst du die 2048?',
 help:'Schieben: wischen oder <kbd>Pfeiltasten</kbd>. Rückgängig mit <kbd>Z</kbd>: bei Leicht beliebig oft, bei Mittel einmal pro Zug, bei Schwer gar nicht. Bei Schwer kommen öfter Vieren. Wenn nichts mehr geht, ist die Runde vorbei. Mit „Fertig“ trägst du dich jederzeit ein.',
 boards:[{id:'verdoppler',name:'Verdoppler'}],
 art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#241752"/><g transform="translate(86 16)"><rect width="148" height="148" rx="16" fill="#140b2e"/>${[[2,'#efe6ff','#2a1250'],[4,'#e0ccff','#2a1250'],[8,'#ffb35c','#fff'],[16,'#ff8a3d','#fff'],[32,'#ff6b4a','#fff'],[64,'#e8452c','#fff'],[128,'#3fe0c5','#0b3b36'],[256,'#ffd23f','#3a2a00'],[0,'',''],[2,'#efe6ff','#2a1250'],[0,'',''],[512,'#7b4fd6','#fff'],[4,'#e0ccff','#2a1250'],[0,'',''],[8,'#ffb35c','#fff'],[2048,'#ffd23f','#3a2a00']].map((t,i)=>{const x=8+(i%4)*35,y=8+(i>>2)*35;return t[0]?`<rect x="${x}" y="${y}" width="31" height="31" rx="7" fill="${t[1]}"/><text x="${x+15.5}" y="${y+21}" font-family="Lilita One,Nunito" font-size="${t[0]>999?10:t[0]>99?12:15}" text-anchor="middle" fill="${t[2]}">${t[0]}</text>`:`<rect x="${x}" y="${y}" width="31" height="31" rx="7" fill="#2a1d5a"/>`}).join('')}</g></svg>`,
 mount(box,api){
  if(!document.getElementById('v2css')){const st=document.createElement('style');st.id='v2css';st.textContent=`
.v2{width:min(100%,520px);display:flex;flex-direction:column;gap:14px}
.v2top{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap}
.v2s{background:var(--panel);border-radius:14px;padding:6px 16px;box-shadow:inset 0 0 0 1px var(--line);min-width:96px}
.v2s small{display:block;color:var(--soft);font-size:13px}
.v2s b{font:400 26px "Lilita One",Nunito}
.v2top .sp{flex:1}
.v2g{position:relative;aspect-ratio:1;background:#140b2e;border-radius:22px;padding:3%;box-shadow:var(--sh),inset 0 0 0 1px var(--line);touch-action:none;user-select:none;-webkit-user-select:none;outline:none}
.v2g .cells,.v2g .tiles{position:absolute;inset:3%;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(4,1fr);gap:3%}
.v2g .cells i{background:#2a1d5a;border-radius:14px}
.v2g .tiles{display:block}
.v2t{position:absolute;width:22.75%;height:22.75%;border-radius:14px;display:grid;place-items:center;font:400 clamp(20px,6.5vw,44px)/1 "Lilita One",Nunito;transition:left .12s ease-out,top .12s ease-out;box-shadow:inset 0 -5px 0 rgba(0,0,0,.18)}
.v2t.n{animation:v2n .2s .08s backwards}.v2t.m{animation:v2m .22s .1s}
@keyframes v2n{from{transform:scale(0)}}@keyframes v2m{50%{transform:scale(1.15)}}
.v2msg{text-align:center;color:var(--gold);font-weight:900;min-height:24px}`;document.head.appendChild(st)}
  let dif=SH.getDiff('verdoppler'),hist=[];SH.diffBar(box,'verdoppler',d=>{dif=d;reset()});
  box.insertAdjacentHTML('beforeend',`<div class="v2"><div class="v2top"><div class="v2s"><small>Punkte</small><b id="v2p">0</b></div><div class="v2s"><small>Größte Zahl</small><b id="v2x">2</b></div><span class="sp"></span><button class="ghost" id="v2u">Rückgängig</button><button class="ghost" id="v2n">Neu</button><button class="play" id="v2f" style="min-height:44px;font-size:16px">Fertig</button></div>
<div class="v2g" id="v2g" tabindex="0" aria-label="Spielfeld, wischen oder Pfeiltasten"><div class="cells">${'<i></i>'.repeat(16)}</div><div class="tiles" id="v2t"></div></div><div class="v2msg" id="v2m"></div></div>`);
  const q=id=>box.querySelector('#'+id),g=q('v2g'),tl=q('v2t');
  const CL={2:['#efe6ff','#2a1250'],4:['#e0ccff','#2a1250'],8:['#ffb35c','#fff'],16:['#ff8a3d','#fff'],32:['#ff6b4a','#fff'],64:['#e8452c','#fff'],128:['#3fe0c5','#0b3b36'],256:['#2cc3a8','#fff'],512:['#7b4fd6','#fff'],1024:['#5b2bb5','#fff'],2048:['#ffd23f','#3a2a00']};
  let tiles,score,over,won,id=0,undo=null,gone=false;
  function snap(){return{tiles:tiles.map(t=>({...t})),score}}
  function at(i){return tiles.find(t=>t.i===i&&!t.dead)}
  function add(){const e=[];for(let i=0;i<16;i++)if(!at(i))e.push(i);if(!e.length)return;tiles.push({id:id++,i:e[Math.random()*e.length|0],v:Math.random()<(dif==='s'?.75:.9)?2:4,n:1})}
  function reset(){hist=[];tiles=[];els.forEach(e=>e.remove());els.clear();score=0;over=false;won=false;undo=null;add();add();render();q('v2m').textContent='';g.focus({preventScroll:true})}
  function move(d){if(over)return;const before=snap();let moved=false,gain=0;tiles=tiles.filter(t=>!t.dead);tiles.forEach(t=>{t.n=0;t.m=0});
    for(let k=0;k<4;k++){const idx=[0,1,2,3].map(j=>d==='l'?k*4+j:d==='r'?k*4+3-j:d==='u'?j*4+k:(3-j)*4+k);
      const line=idx.map(i=>at(i)).filter(Boolean);let pos=0,lastT=null;
      for(const t of line){if(lastT&&lastT.v===t.v&&!lastT.m){t.i=lastT.i;t.dead=1;lastT.v*=2;lastT.m=1;gain+=lastT.v;moved=true;lastT=null;continue}
        const ni=idx[pos++];if(t.i!==ni){t.i=ni;moved=true}lastT=t}}
    if(!moved)return;undo=dif==='s'?null:before;if(dif==='l')hist.push(before);score+=gain;add();render();SH.tone(gain?520+Math.min(800,gain):300,.06,'triangle',.07);
    const mx=Math.max(...tiles.filter(t=>!t.dead).map(t=>t.v));
    if(!won&&mx>=2048){won=true;SH.jingle();q('v2m').textContent='Du hast die 2048 geschafft! Spiel ruhig weiter.'}
    setTimeout(()=>{if(gone)return;tiles=tiles.filter(t=>!t.dead);render();if(!canMove()){over=true;q('v2m').textContent='Keine Züge mehr!';setTimeout(()=>!gone&&end('Keine Züge mehr!'),600)}},140)}
  function canMove(){const v=Array(16).fill(0);tiles.forEach(t=>{if(!t.dead)v[t.i]=t.v});if(v.includes(0))return true;for(let i=0;i<16;i++){if(i%4<3&&v[i]===v[i+1])return true;if(i<12&&v[i]===v[i+4])return true}return false}
  function end(h){over=true;const mx=Math.max(...tiles.filter(t=>!t.dead).map(t=>t.v));api.finish({board:SH.bid('verdoppler',dif),boardName:'Verdoppler · '+SH.dname(dif),score,label:score+' Punkte · bis '+mx,headline:h,funken:Math.floor(score/150)},reset)}
  const els=new Map();
  function render(){const live=new Set();
    for(const t of tiles){let el=els.get(t.id);if(!el){el=document.createElement('div');el.className='v2t'+(t.n?' n':'');tl.appendChild(el);els.set(t.id,el)}live.add(t.id);
      const c=CL[Math.min(t.v,2048)]||['#2a1250','#fff'];el.style.left=(t.i%4)*25.75+'%';el.style.top=(t.i>>2)*25.75+'%';el.style.background=c[0];el.style.color=c[1];el.style.zIndex=t.dead?1:2;
      el.style.fontSize=t.v>999?'clamp(16px,4.6vw,32px)':t.v>99?'clamp(18px,5.5vw,38px)':'';el.textContent=t.v;if(t.m){el.classList.remove('m');void el.offsetWidth;el.classList.add('m')}}
    for(const[k,el]of els)if(!live.has(k)){el.remove();els.delete(k)}
    const lv=tiles.filter(t=>!t.dead);q('v2p').textContent=score;q('v2x').textContent=lv.length?Math.max(...lv.map(t=>t.v)):2;q('v2u').disabled=!undo}
  SH.swipe(g,move);
  q('v2n').onclick=()=>{SH.click();reset()};
  q('v2u').onclick=()=>{if(!undo)return;SH.click();const u=undo;tiles=u.tiles.filter(t=>!t.dead);tiles.forEach(t=>{t.n=0;t.m=0});score=u.score;if(dif==='l'){hist.pop();undo=hist.length?hist[hist.length-1]:null}else undo=null;over=false;render()};
  q('v2f').onclick=()=>{SH.click();if(score>0)end('Gut gespielt!');else q('v2m').textContent='Mach erst ein paar Züge.'};
  reset();
  return{key(e,down){if(!down)return;const m={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'}[e.code];if(m){e.preventDefault();move(m)}else if(e.code==='KeyZ')q('v2u').click()},
    stop(){gone=true}};
 }});
