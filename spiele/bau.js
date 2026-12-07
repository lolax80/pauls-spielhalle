/* Würfelwelt: kleine Bauwelt aus Würfeln mit Tag und Nacht und Bauaufträgen */
{
const N=12,MAXH=8,TW=44,THH=22,HZ=20,VW=720,VH=440;
const MAT=[
 {n:'Wiese',c:'#6fcf5a',k:'gras'},{n:'Stein',c:'#9aa3b5',k:'stein'},{n:'Holz',c:'#c98b4f',k:'holz'},{n:'Sand',c:'#f0d58a',k:'sand'},
 {n:'Wasser',c:'#4aa8ff',k:'wasser',a:.72},{n:'Ziegel',c:'#e0584a',k:'ziegel'},{n:'Glas',c:'#9ff3e6',k:'glas',a:.4},{n:'Gold',c:'#ffd23f',k:'gold',glow:'#ffd23f'},{n:'Lava',c:'#ff7a2f',k:'lava',glow:'#ff5a1f'}];
const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return`rgb(${f(r)},${f(g)},${f(b)})`};
const QUESTS=[
 ['Setz 10 Blöcke',w=>w.placed>=10],
 ['Baue einen Turm, 6 Blöcke hoch',w=>w.cols.some(s=>s.length>=6)],
 ['Benutze 4 verschiedene Materialien',w=>new Set(w.cols.flat()).size>=4],
 ['Eine Mauer: 6 Steine in einer Reihe',w=>run(w,6,m=>m===1)],
 ['Ein Haus: 3 mal 3 Holz-Fläche',w=>area(w,3,3,m=>m===2)],
 ['Ein Teich: 2 mal 2 Wasser-Fläche',w=>area(w,2,2,m=>m===4)],
 ['Lass es leuchten: 3 Gold- oder Lavablöcke',w=>w.cols.flat().filter(m=>m>=7).length>=3],
 ['Ein tiefes Loch: 3 Felder unter dem Rand',w=>{for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const h=w.cols[y*N+x].length;if(h+3<=Math.min(w.cols[y*N+x-1].length,w.cols[y*N+x+1].length,w.cols[(y-1)*N+x].length,w.cols[(y+1)*N+x].length))return true}return false}]];
const top=(w,x,y)=>{const s=w.cols[y*N+x];return s.length?s[s.length-1]:-1};
function run(w,len,f){for(let y=0;y<N;y++){let a=0,b=0;for(let x=0;x<N;x++){a=f(top(w,x,y))?a+1:0;b=f(top(w,y,x))?b+1:0;if(a>=len||b>=len)return true}}return false}
function area(w,aw,ah,f){for(let y=0;y<=N-ah;y++)for(let x=0;x<=N-aw;x++){let ok=true;for(let j=0;j<ah&&ok;j++)for(let i=0;i<aw;i++)if(!f(top(w,x+i,y+j))){ok=false;break}if(ok)return true}return false}
function gen(){const cols=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const h=Math.max(1,Math.min(3,Math.round(1.4+Math.sin(x*.7)*.9+Math.cos(y*.6+1)*.9)));const s=[];for(let k=0;k<h;k++)s.push(k===h-1?(h===1?3:0):1);cols.push(s)}return{cols,placed:0,done:[]}}
SH.add({id:'bau',name:'Würfelwelt',color:'#7be36a',tag:'Bauen',
 desc:'Bau dir deine eigene Welt aus bunten Würfeln. Es gibt acht Materialien, Tag und Nacht und kleine Bauaufträge.',
 help:'Wähle unten ein Material und tippe in der Welt auf einen Würfel, um darauf zu bauen. Mit „Abbauen“ nimmst du Würfel weg. Mit ↻ drehst du die Welt. Die Bauaufträge lösen sich von allein, wenn du richtig baust. Mit „Abgeben“ trägst du deine Punkte in die Bestenliste ein. Deine Welt wird gespeichert.',
 boards:[{id:'bau',name:'Würfelwelt'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1b3a5c"/><circle cx="262" cy="38" r="16" fill="#ffd23f"/><g><path d="M70 120l40-20 40 20-40 20z" fill="#6fcf5a"/><path d="M70 120l40 20v24l-40-20z" fill="#9a6a3a"/><path d="M150 120l-40 20v24l40-20z" fill="#7a4f28"/><path d="M130 88l40-20 40 20-40 20z" fill="#9aa3b5"/><path d="M130 88l40 20v26l-40-20z" fill="#7b8498"/><path d="M210 88l-40 20v26l40-20z" fill="#5f6a80"/><path d="M170 56l30-15 30 15-30 15z" fill="#e0584a"/><path d="M170 56l30 15v22l-30-15z" fill="#b8402f"/><path d="M230 56l-30 15v22l30-15z" fill="#8a2e22"/></g></svg>',
 mount(box,api){
  const s=SH.stage(box,VW,VH,{vh:62}),c=s.c;
  if(!document.getElementById('bcss')){const st=document.createElement('style');st.id='bcss';st.textContent=`
.bw{width:100%;max-width:1000px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.bwt{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.bwt .sp{flex:1}
.bwp{display:grid;grid-template-columns:repeat(auto-fit,minmax(70px,1fr));gap:8px}
.bwp button{min-height:56px;display:flex;flex-direction:column;gap:3px;align-items:center;justify-content:center;font-size:13px;font-weight:900;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);padding:6px}
.bwp button i{width:26px;height:26px;border-radius:7px;display:block;box-shadow:inset 0 -5px 0 rgba(0,0,0,.25),inset 0 0 0 2px rgba(255,255,255,.25)}
.bwp button.on{box-shadow:inset 0 0 0 3px #fff;background:rgba(255,255,255,.14)}
.bwq{background:var(--panel);border-radius:16px;padding:12px 14px;box-shadow:inset 0 0 0 1px var(--line)}.bwq h4{margin:0 0 8px;font:400 18px "Lilita One",Nunito}
.bwq ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:6px 14px}.bwq li{display:flex;gap:8px;align-items:center;color:var(--soft);font-size:15px}.bwq li.ok{color:var(--mint);font-weight:800}
.bwq li b{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;background:rgba(255,255,255,.1);font-size:14px}.bwq li.ok b{background:var(--mint);color:#06332b}
.bwi{color:var(--soft);font-weight:800;font-size:15px}.bwi b{color:var(--ink)}`;document.head.appendChild(st)}
  const wrap=document.createElement('div');wrap.className='bw';box.insertBefore(wrap,s.el);wrap.appendChild(s.el);
  wrap.insertAdjacentHTML('afterbegin','<div class="bwt"><span id="bwd"></span><span class="sp"></span><span class="bwi" id="bwi"></span></div>');
  wrap.insertAdjacentHTML('beforeend','<div class="bwt"><button class="play" id="bwb">🧱 Bauen</button><button class="ghost" id="bwr">⛏ Abbauen</button><button class="ghost" id="bwrot" aria-label="Welt drehen">↻ Drehen</button><button class="ghost" id="bwn">🌙 Nacht</button><span class="sp"></span><button class="ghost" id="bwnew">Neue Welt</button><button class="play" id="bwg">Abgeben</button></div><div class="bwp" id="bwp"></div><div class="bwq"><h4>Bauaufträge</h4><ul id="bwq"></ul></div>');
  const q=id=>wrap.querySelector('#'+id);
  let dif=SH.getDiff('bau'),W,mat=0,mode='b',rot=0,night=false,hits=[],hov=null,gone=false,raf=0,fly=[];
  const cap=()=>({l:Infinity,m:150,s:70}[dif]);
  const key=()=>'bau.'+dif;
  function load(){const w=SH.store.get(key(),null);W=w&&Array.isArray(w.cols)&&w.cols.length===N*N?w:gen();if(dif!=='l'&&!w){W.placed=0}pal();quests(true);info();}
  function save(){SH.store.set(key(),W)}
  const used=()=>Math.max(0,(W.placed|0)-(W.removed|0));
  function pal(){q('bwp').innerHTML=MAT.map((m,i)=>`<button data-m="${i}" class="${i===mat?'on':''}"><i style="background:${m.c};${m.a?'opacity:'+Math.max(.6,m.a)+';':''}"></i>${m.n}</button>`).join('')}
  function info(){const cp=cap();q('bwi').innerHTML=cp===Infinity?`Aufträge <b>${W.done.length}/${QUESTS.length}</b>`:`Vorrat <b>${Math.max(0,cp-used())}</b> · Aufträge <b>${W.done.length}/${QUESTS.length}</b>`;q('bwb').className=mode==='b'?'play':'ghost';q('bwr').className=mode==='r'?'play':'ghost'}
  function quests(silent){let nd=0;QUESTS.forEach(([t,f],i)=>{const ok=f(W);if(ok&&!W.done.includes(i)){W.done.push(i);nd++;if(!silent){SH.jingle();const d=document.createElement('div');d.className='toast';d.textContent='Auftrag geschafft: '+t;document.body.appendChild(d);setTimeout(()=>d.remove(),2400)}}});
    q('bwq').innerHTML=QUESTS.map(([t],i)=>`<li class="${W.done.includes(i)?'ok':''}"><b>${W.done.includes(i)?'✓':''}</b>${t}</li>`).join('');info()}
  /* Welt-Zelle zu Ansicht */
  const wc=(u,v)=>rot===0?[u,v]:rot===1?[v,N-1-u]:rot===2?[N-1-u,N-1-v]:[N-1-v,u];
  const colAt=(u,v)=>{if(u<0||v<0||u>=N||v>=N)return null;const[x,y]=wc(u,v);return W.cols[y*N+x]};
  const ox=VW/2,oy=70;const pr=(u,v,z)=>[ox+(u-v)*TW/2,oy+(u+v)*THH/2-z*HZ];
  function pattern(m,pts,k){ /* kleine Muster auf der Oberseite/Seiten */ }
  function face(pts,col,a){c.globalAlpha=a||1;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill();c.globalAlpha=1}
  function cube(u,v,k,mi,vis,reg){const m=MAT[mi],a=m.a;
    const t=[pr(u,v,k+1),pr(u+1,v,k+1),pr(u+1,v+1,k+1),pr(u,v+1,k+1)],r=[pr(u+1,v,k+1),pr(u+1,v+1,k+1),pr(u+1,v+1,k),pr(u+1,v,k)],l=[pr(u,v+1,k+1),pr(u+1,v+1,k+1),pr(u+1,v+1,k),pr(u,v+1,k)];
    if(vis.r){face(r,shade(m.c,.78),a);if(reg)hits.push({p:r,t:'r',u,v,k})}
    if(vis.l){face(l,shade(m.c,.6),a);if(reg)hits.push({p:l,t:'l',u,v,k})}
    if(vis.t){face(t,shade(m.c,1.05),a);if(reg)hits.push({p:t,t:'t',u,v,k})
      c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=1;c.beginPath();c.moveTo(...t[3]);c.lineTo(...t[0]);c.lineTo(...t[1]);c.stroke();
      const cx=(t[0][0]+t[2][0])/2,cy=(t[0][1]+t[2][1])/2;
      if(m.k==='ziegel'){c.strokeStyle='rgba(255,255,255,.35)';c.beginPath();c.moveTo(cx-TW*.22,cy);c.lineTo(cx+TW*.22,cy);c.stroke()}
      else if(m.k==='stein'||m.k==='sand'){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(cx-6,cy-2,3,2);c.fillRect(cx+3,cy+1,3,2)}
      else if(m.k==='holz'){c.strokeStyle='rgba(80,40,10,.3)';c.beginPath();c.moveTo(cx-TW*.2,cy-2);c.lineTo(cx+TW*.2,cy-2);c.moveTo(cx-TW*.15,cy+3);c.lineTo(cx+TW*.15,cy+3);c.stroke()}
      else if(m.k==='gras'){c.fillStyle='rgba(255,255,255,.18)';c.fillRect(cx-5,cy-1,2,2);c.fillRect(cx+4,cy+2,2,2)}
      else if(m.k==='glas'||m.k==='wasser'){c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(cx-8,cy+1);c.lineTo(cx-2,cy-3);c.stroke()}}}
  function draw(now){hits=[];s.begin();const tt=now/1000;
    const g=c.createLinearGradient(0,0,0,VH);if(night){g.addColorStop(0,'#070b24');g.addColorStop(1,'#1a1048')}else{g.addColorStop(0,'#5fb7ff');g.addColorStop(1,'#cfeaff')}c.fillStyle=g;c.fillRect(0,0,VW,VH);
    if(night){c.fillStyle='#fff';for(let i=0;i<40;i++){c.globalAlpha=.4+.5*Math.abs(Math.sin(tt+i));c.fillRect((i*131)%VW,(i*71)%(VH*.6),2,2)}c.globalAlpha=1;c.fillStyle='#f4f1d8';c.beginPath();c.arc(640,60,22,0,7);c.fill();c.fillStyle='#070b24';c.beginPath();c.arc(650,54,19,0,7);c.fill()}
    else{c.fillStyle='#fff6b0';c.beginPath();c.arc(640,60,26,0,7);c.fill();c.fillStyle='rgba(255,255,255,.8)';for(const[x,y,r]of[[120,70,26],[150,62,20],[100,76,18],[460,50,22],[490,56,16]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}}
    /* Boden */
    face([pr(0,0,0),pr(N,0,0),pr(N,N,0),pr(0,N,0)],night?'#141a3c':'#4a6f8f');
    c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(...pr(i,0,0));c.lineTo(...pr(i,N,0));c.moveTo(...pr(0,i,0));c.lineTo(...pr(N,i,0));c.stroke()}
    const glows=[];
    for(let d=0;d<2*N-1;d++)for(let u=Math.max(0,d-N+1);u<=Math.min(N-1,d);u++){const v=d-u,s0=colAt(u,v);if(!s0)continue;const nr=colAt(u+1,v),nl=colAt(u,v+1);
      for(let k=0;k<s0.length;k++){const mi=s0[k];const vis={t:k===s0.length-1,r:!nr||nr.length<=k||(MAT[nr[k]].a&&MAT[mi].a!==MAT[nr[k]].a),l:!nl||nl.length<=k||(MAT[nl[k]].a&&MAT[mi].a!==MAT[nl[k]].a)};
        if(vis.t||vis.r||vis.l)cube(u,v,k,mi,vis,true);if(MAT[mi].glow)glows.push([u,v,k,MAT[mi].glow])}}
    if(hov&&hov.t){const m=hov;const t=[pr(m.u,m.v,m.k+1),pr(m.u+1,m.v,m.k+1),pr(m.u+1,m.v+1,m.k+1),pr(m.u,m.v+1,m.k+1)];c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();t.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.stroke()}
    if(night){c.globalCompositeOperation='multiply';c.fillStyle='#5a62b0';c.fillRect(0,0,VW,VH);c.globalCompositeOperation='source-over'}
    for(const[u,v,k,col]of glows){const[x,y]=pr(u+.5,v+.5,k+.5),r=night?70:26;const gr=c.createRadialGradient(x,y,2,x,y,r);gr.addColorStop(0,col+(night?'cc':'55'));gr.addColorStop(1,col+'00');c.globalCompositeOperation='lighter';c.fillStyle=gr;c.fillRect(x-r,y-r,r*2,r*2);c.globalCompositeOperation='source-over'}
    /* Partikel */
    for(const p of fly){p.t+=1/60;c.globalAlpha=Math.max(0,1-p.t*1.6);c.fillStyle=p.c;c.fillRect(p.x+p.vx*p.t*60,p.y+p.vy*p.t*60+p.t*p.t*500*.5,5,5)}c.globalAlpha=1;fly=fly.filter(p=>p.t<.6)}
  const inPoly=(p,x,y)=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],cr=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(cr===0)continue;const sg=cr>0?1:-1;if(s&&sg!==s)return false;s=sg}return true};
  function pick(e){const p=s.pos(e);for(let i=hits.length-1;i>=0;i--){if(inPoly(hits[i].p,p.x,p.y))return hits[i]}return null}
  function burst(h,col){const p=hits.find(x=>x===h);const m=h.p;const x=(m[0][0]+m[2][0])/2,y=(m[0][1]+m[2][1])/2;for(let i=0;i<10;i++)fly.push({x,y,vx:(Math.random()-.5)*3,vy:-Math.random()*5,c:col,t:0})}
  function act(h){if(!h)return;
    let u=h.u,v=h.v;
    if(mode==='r'){const col=colAt(u,v);if(!col||!col.length)return;const mi=col.pop();W.removed=(W.removed|0)+1;burst(h,MAT[mi].c);SH.tone(260,.08,'square',.06,160)}
    else{if(h.t==='r')u++;else if(h.t==='l')v++;const col=colAt(u,v);if(!col)return;if(col.length>=MAXH){SH.tone(220,.1,'sine',.08);return}
      if(cap()!==Infinity&&used()>=cap()){const d=document.createElement('div');d.className='toast';d.textContent='Dein Vorrat ist leer. Baue etwas ab, um Blöcke zurückzubekommen.';document.body.appendChild(d);setTimeout(()=>d.remove(),2200);return}
      col.push(mat);W.placed=(W.placed|0)+1;SH.tone(420+mat*30,.07,'triangle',.08,700+mat*30);burst(h,MAT[mat].c)}
    quests();save()}
  s.cv.style.touchAction='manipulation';
  s.cv.addEventListener('pointerdown',e=>{e.preventDefault();const h=pick(e);act(h)});
  s.cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const h=pick(e);hov=h&&h.t==='t'?h:h&&mode==='b'?null:h}});
  s.cv.addEventListener('pointerleave',()=>hov=null);
  q('bwp').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;mat=+b.dataset.m;mode='b';SH.click();pal();info()});
  q('bwb').onclick=()=>{mode='b';SH.click();info()};q('bwr').onclick=()=>{mode='r';SH.click();info()};
  q('bwrot').onclick=()=>{rot=(rot+1)%4;SH.click()};
  q('bwn').onclick=()=>{night=!night;q('bwn').textContent=night?'☀️ Tag':'🌙 Nacht';SH.click()};
  q('bwnew').onclick=e=>{const b=e.currentTarget;if(b.dataset.sure){W=gen();W.removed=0;save();quests(true);delete b.dataset.sure;b.textContent='Neue Welt'}else{b.dataset.sure=1;b.textContent='Wirklich? Nochmal tippen';setTimeout(()=>{delete b.dataset.sure;b.textContent='Neue Welt'},3000)}};
  q('bwg').onclick=()=>{SH.click();const pts=W.done.length*100+Math.min(W.placed|0,300);if(pts<50){const d=document.createElement('div');d.className='toast';d.textContent='Bau erst ein bisschen, dann kannst du abgeben.';document.body.appendChild(d);setTimeout(()=>d.remove(),2200);return}
    const nq=W.done.length;api.finish({board:SH.bid('bau',dif),boardName:'Würfelwelt · '+SH.dname(dif),score:pts,label:nq+' von '+QUESTS.length+' Aufträgen · '+pts+' Punkte',headline:nq===QUESTS.length?'Meisterbauer!':'Schön gebaut!',funken:Math.min(40,Math.round((nq*4+Math.min(W.placed|0,200)/20)*({l:.7,m:1,s:1.4}[dif])))},()=>{W=gen();W.removed=0;save();quests(true)})};
  SH.diffBar(q('bwd'),'bau',d=>{save();dif=d;load()});
  load();
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;draw(now);raf=requestAnimationFrame(f)})}
  loop();
  return{stop(){gone=true;cancelAnimationFrame(raf);save();s.ro&&s.ro.disconnect()},pause(){save()},sound(){}};
 }});
}
