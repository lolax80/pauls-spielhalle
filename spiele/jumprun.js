/* Sprungland: Jump-and-Run mit Münzen, Gegnern zum Draufspringen und Federn */
{
/*JR*/
const T=32,VH=384,PW=20,PH=28;
function mk(w){const g=Array.from({length:12},()=>Array(w).fill('.'));
  const o={g,w,gr(a,b,top=9){for(let c=a;c<b;c++)for(let r=top;r<12;r++)g[r][c]='#';return o},
   pl(a,len,r){for(let c=a;c<a+len;c++)g[r][c]='#';return o},
   co(c,r){g[r][c]='o';return o},cs(a,b,r){for(let c=a;c<=b;c++)g[r][c]='o';return o},
   en(c,r){g[r][c]='e';return o},sp(c,n,top=9){for(let i=0;i<n;i++)g[top-1][c+i]='^';return o},
   fe(c,top=9){g[top-1][c]='B';return o},cp(c,top=9){g[top-1][c]='C';return o},
   go(c,top=9){g[top-1][c]='G';return o},st(c,top=9){g[top-1][c]='S';return o}};return o}
const LV=[
 {name:'Wiesenstart',th:0,par:55,b:()=>mk(72).gr(0,22).gr(24,40).gr(43,72).st(2).pl(10,4,6).pl(30,3,7).co(11,5).co(12,5).co(13,5).co(31,6).co(32,6).cs(18,20,7).cs(26,28,7).cs(36,38,7).en(33,8).en(54,8).en(60,8).cs(50,56,7).cp(45).go(68).co(22,8).co(23,8).co(41,8).co(42,8)},
 {name:'Pilzhügel',th:1,par:70,b:()=>mk(86).gr(0,14).gr(14,24,8).gr(24,34,7).gr(34,44,8).gr(47,60,9).gr(60,70,8).gr(70,86,9).st(2).en(18,7).en(28,6).en(40,7).en(52,8).en(66,7).cs(15,18,6).cs(25,30,5).cs(35,39,6).co(45,8).co(46,8).cs(61,66,6).cp(48).sp(56,2).sp(77,2).cs(73,80,7).go(82)},
 {name:'Schwebe-Inseln',th:2,par:80,b:()=>mk(90).gr(0,10).pl(12,4,8).pl(18,3,7).pl(23,4,6).pl(29,3,7).pl(34,3,8).gr(39,50,9).pl(52,3,7).pl(57,3,6).pl(62,4,7).gr(68,90,9).st(2).cs(12,15,7).cs(18,20,6).cs(23,26,5).cs(29,31,6).cs(34,36,7).co(52,6).co(53,6).co(57,5).co(58,5).cs(62,65,6).en(43,8).en(75,8).en(82,8).cp(41).cp(70).sp(46,2).go(86)},
 {name:'Stachelweg',th:3,par:80,b:()=>mk(96).gr(0,16).gr(18,30).gr(32,48).gr(51,64).gr(66,96).st(2).sp(9,2).sp(22,2).sp(26,3).sp(38,2).sp(42,1).sp(55,3).sp(70,2).sp(76,2).sp(84,3).cs(8,11,6).cs(21,24,6).cs(25,29,5).cs(37,40,6).cs(54,58,6).cs(69,72,6).cs(75,78,6).cs(83,87,6).en(12,8).en(35,8).en(60,8).en(80,8).en(90,8).cp(33).cp(67).go(92)},
 {name:'Federsprung',th:4,par:75,b:()=>mk(88).gr(0,14).fe(10).pl(14,5,5).cs(14,18,4).gr(20,30).fe(27).pl(31,4,4).pl(37,4,5).cs(31,34,3).cs(37,40,4).gr(42,58).en(46,8).en(52,8).pl(58,3,7).gr(64,88).fe(70).pl(71,6,4).cs(71,76,3).en(80,8).sp(60,1,9).st(2).cp(43).cp(66).co(60,6).co(61,6).go(85)},
 {name:'Gipfelsturm',th:5,par:110,b:()=>mk(120).gr(0,12).gr(12,20,8).gr(20,28,7).gr(28,36,6).pl(38,3,6).pl(43,3,5).gr(47,60,6).gr(60,66,7).gr(69,76,8).gr(78,90,9).pl(92,3,7).pl(97,3,6).gr(102,120,9).st(2).en(15,7).en(24,6).en(32,5).en(52,5).en(82,8).en(108,8).en(113,8).sp(54,2,6).sp(84,2,9).cs(13,18,6).cs(21,26,5).cs(29,34,4).co(38,5).co(39,5).co(43,4).co(44,4).cs(48,58,4).cs(61,64,5).cs(70,74,6).cs(79,88,7).co(92,6).co(93,6).co(97,5).co(98,5).cs(103,118,7).cp(30,6).cp(62,7).cp(80,9).go(116)}
];
function parse(L){const w=L.b(),g=w.g,en=[],coins=[],cps=[];let sx=2,sy=8,gx=0,gy=0;
  for(let r=0;r<12;r++)for(let c=0;c<w.w;c++){const ch=g[r][c];if(ch==='S'){sx=c;sy=r;g[r][c]='.'}else if(ch==='G'){gx=c;gy=r;g[r][c]='.'}else if(ch==='e'){en.push({x:c*T+T/2,y:(r+1)*T,vx:-60,dead:0});g[r][c]='.'}else if(ch==='o'){coins.push({c,r});g[r][c]='.'}else if(ch==='C'){cps.push({c,r});g[r][c]='.'}}
  return{...L,g,W:w.w,sx:sx*T+T/2,sy:(sy+1)*T,gx,gy,en,coins,cps}}
const sol=(M,c,r)=>c<0||c>=M.W?true:r<0||r>=12?false:(M.g[r][c]==='#'||M.g[r][c]==='B');
function newW(M,lives){return{M,p:{x:M.sx,y:M.sy,vx:0,vy:0,on:0,coy:0,jb:0,face:1,cx:M.sx,cy:M.sy,inv:1},en:M.en.map(e=>({...e})),got:new Set(),cps:new Set(),t:0,hurt:0,won:0,lives,stomp:0}}
function box(M,x,y){const c0=Math.floor((x-PW/2)/T),c1=Math.floor((x+PW/2-.01)/T),r0=Math.floor((y-PH)/T),r1=Math.floor((y-.01)/T);return[c0,c1,r0,r1]}
function hit(M,x,y){const[a,b,c,d]=box(M,x,y);for(let r=c;r<=d;r++)for(let q=a;q<=b;q++)if(sol(M,q,r))return true;return false}
function step(W,inp,dt){const M=W.M,p=W.p;W.hurt=0;W.t+=dt;p.inv=Math.max(0,p.inv-dt);
  const want=(inp.r?1:0)-(inp.l?1:0);if(want)p.face=want;
  const tv=want*215,acc=p.on?2600:1700;if(p.vx<tv)p.vx=Math.min(tv,p.vx+acc*dt);else if(p.vx>tv)p.vx=Math.max(tv,p.vx-(want?acc:p.on?2200:600)*dt);
  p.coy=p.on?.1:Math.max(0,p.coy-dt);p.jb=inp.jp?.12:Math.max(0,p.jb-dt);
  if(p.jb>0&&p.coy>0){p.vy=-650;p.coy=0;p.jb=0;p.on=0;W.jumped=1}
  if(!inp.j&&p.vy<-240)p.vy=-240;
  p.vy=Math.min(900,p.vy+1900*dt);
  let nx=p.x+p.vx*dt;if(hit(M,nx,p.y)){const s=Math.sign(p.vx);let k=0;nx=p.x;while(k++<40&&!hit(M,nx+s*.5,p.y))nx+=s*.5;p.vx=0}p.x=Math.max(PW/2,nx);
  let ny=p.y+p.vy*dt;p.on=0;
  if(hit(M,p.x,ny)){const s=Math.sign(p.vy)||1;let k=0;ny=p.y;while(k++<80&&!hit(M,p.x,ny+s*.5))ny+=s*.5;
    if(s>0){p.on=1;const c=Math.floor(p.x/T),r=Math.floor((ny+1)/T);if(M.g[r]&&M.g[r][c]==='B'){p.vy=-960;p.on=0;W.spring=1}else p.vy=0}else p.vy=0}
  p.y=ny;
  /* Münzen */
  const cx0=Math.floor((p.x-PW/2)/T),cx1=Math.floor((p.x+PW/2)/T),cy0=Math.floor((p.y-PH)/T),cy1=Math.floor((p.y-1)/T);
  M.coins.forEach((q,i)=>{if(!W.got.has(i)&&q.c>=cx0&&q.c<=cx1&&q.r>=cy0&&q.r<=cy1){W.got.add(i);W.coin=1}});
  M.cps.forEach((q,i)=>{if(!W.cps.has(i)&&Math.abs(p.x-(q.c*T+T/2))<22&&Math.abs(p.y-((q.r+1)*T))<50){W.cps.add(i);p.cx=q.c*T+T/2;p.cy=(q.r+1)*T;W.cpNew=1}});
  /* Stacheln */
  for(let r=cy0;r<=cy1;r++)for(let c=cx0;c<=cx1;c++)if(M.g[r]&&M.g[r][c]==='^'){const sx=c*T+4,sy=r*T+14;if(p.x+PW/2-3>sx&&p.x-PW/2+3<sx+T-8&&p.y>sy)W.hurt=1}
  if(p.y>12*T+80)W.hurt=1;
  /* Gegner */
  for(const e of W.en){if(e.dead)continue;
    const nx=e.x+e.vx*dt,ah=e.vx>0?nx+13:nx-13,c=Math.floor(ah/T),r=Math.floor((e.y-4)/T);
    if(sol(M,c,r)||!sol(M,c,Math.floor((e.y+4)/T)))e.vx=-e.vx;else e.x=nx;
    if(p.inv<=0||true){const ox=Math.abs(p.x-e.x)<(PW/2+12),oy=p.y>e.y-22&&p.y-PH<e.y;
      if(ox&&oy){if(p.vy>80&&p.y-14<e.y-8){e.dead=1;p.vy=-460;W.stomp=1}else if(p.inv<=0)W.hurt=1}}}
  if(!W.hurt&&Math.abs(p.x-(M.gx*T+T/2))<22&&Math.abs(p.y-((M.gy+1)*T))<70)W.won=1}
function respawn(W){const p=W.p;p.x=p.cx;p.y=p.cy;p.vx=p.vy=0;p.inv=1.4}
/*ENDJR*/

SH.add({id:'jumprun',name:'Sprungland',color:'#7be36a',tag:'Jump-and-Run',cat:'action',
 desc:'Lauf und hüpf durch sechs bunte Welten. Spring auf die Gluppis, sammle Münzen, nimm die Federn und erreiche die Flagge.',
 help:'Mit ◀ und ▶ läufst du, mit dem großen Knopf „Sprung“ hüpfst du. Lange drücken heißt höher springen. Auf einen Gluppi springen besiegt ihn. Stacheln und Löcher kosten ein Herz, dann geht es zum letzten Fähnchen. Tastatur: Pfeile oder A und D, Leertaste oder Pfeil hoch zum Springen.',
 boards:LV.map((l,i)=>({id:'jr'+i,name:'Sprungland: '+l.name})),
 art:'<svg viewBox="0 0 320 180"><defs><linearGradient id="jg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa8ff"/><stop offset="1" stop-color="#bfe8ff"/></linearGradient></defs><rect width="320" height="180" fill="url(#jg)"/><path d="M0 130c40-40 80-40 120 0s90-30 130-10 70 20 70 20v40H0z" fill="#58b84a"/><rect x="0" y="140" width="320" height="40" fill="#8a5a3a"/><rect x="0" y="136" width="320" height="10" fill="#6fd25a"/><g fill="#ffd23f"><circle cx="110" cy="96" r="9"/><circle cx="140" cy="84" r="9"/><circle cx="170" cy="96" r="9"/></g><circle cx="60" cy="120" r="15" fill="#ff7a2f"/><circle cx="55" cy="117" r="4" fill="#fff"/><ellipse cx="230" cy="130" rx="16" ry="12" fill="#b07cff"/><circle cx="224" cy="127" r="3.5" fill="#fff"/><circle cx="236" cy="127" r="3.5" fill="#fff"/></svg>',
 mount(box,api){
  const VW=576,s=SH.stage(box,VW,VH,{vh:62}),c=s.c;
  if(!document.getElementById('jrcss')){const st=document.createElement('style');st.id='jrcss';st.textContent='.jrbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:10px}.jrl{display:flex;gap:6px;flex-wrap:wrap}.jrl button{min-height:40px;min-width:44px;padding:0 10px;background:var(--panel);color:var(--soft);box-shadow:inset 0 0 0 1px var(--line);font-size:15px;line-height:1.1}.jrl button.on{background:#fff;color:#1a1033}.jrl button small{display:block;font-size:10px;color:#e0a800}.jrpad{display:flex;gap:12px;justify-content:space-between;margin-top:12px;touch-action:none;user-select:none;-webkit-user-select:none}.jrpad .gp{display:flex;gap:12px}.jrpad button{height:78px;min-width:84px;font-size:34px;border-radius:22px;background:var(--panel);color:#fff;box-shadow:inset 0 0 0 2px var(--line),0 5px 0 rgba(0,0,0,.3);touch-action:none}.jrpad button small{font-size:13px;display:block;font-weight:800;margin-top:-4px}.jrpad button.on{background:#fff;color:#1a1033;transform:translateY(3px)}.jrpad .ju{min-width:150px;background:linear-gradient(#7be36a,#3fb34a);color:#0e3a14}';document.head.appendChild(st)}
  const bar=document.createElement('div');bar.className='jrbar';box.insertBefore(bar,s.el);
  const dbox=document.createElement('span'),lbox=document.createElement('div');lbox.className='jrl';bar.appendChild(dbox);bar.appendChild(lbox);
  const pad=document.createElement('div');pad.className='jrpad';pad.innerHTML='<div class="gp"><button type="button" data-k="L" aria-label="links">◀</button><button type="button" data-k="R" aria-label="rechts">▶</button></div><button type="button" class="ju" data-k="J" aria-label="Sprung">⤊<small>Sprung</small></button>';box.appendChild(pad);
  let dif=SH.getDiff('jumprun'),lvl=0,M,W,mode='ready',acc=0,raf=0,last=0,gone=false,keys={},hold={L:new Set(),R:new Set(),J:new Set()},jp=false,jprev=false,camx=0,parts=[],hearts=0,maxL=0,t0=0,tm=0,flash=0;
  const best=()=>SH.store.get('jr.'+dif,{});
  const LIVES={l:99,m:5,s:3};
  function chips(){const b=best();lbox.innerHTML=LV.map((l,i)=>`<button data-l="${i}" class="${i===lvl?'on':''}" aria-label="Level ${i+1}: ${l.name}">${i+1}<small>${b[i]?b[i]:'&nbsp;'}</small></button>`).join('')}
  lbox.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){SH.click();load(+b.dataset.l)}});
  function load(i){lvl=Math.max(0,Math.min(LV.length-1,i));M=parse(LV[lvl]);maxL=LIVES[dif];W=newW(M,maxL);mode='ready';parts=[];camx=0;tm=0;for(const k in hold)hold[k].clear();chips();
    s.show('Level '+(lvl+1)+': '+M.name,'Lauf nach rechts bis zur Flagge. Spring auf Gluppis, sammle Münzen und weiche Stacheln aus.'+(dif==='l'?' Auf Leicht hast du unendlich Herzen.':' Du hast '+maxL+' Herzen.'),[['Los geht’s!',()=>{s.hide();mode='play';last=performance.now();acc=0}]]);draw(0)}
  function burst(x,y,col,n){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*300,vy:-Math.random()*300,l:.6,col})}
  function sim(dt){const inp={l:keys.ArrowLeft||keys.KeyA||hold.L.size>0,r:keys.ArrowRight||keys.KeyD||hold.R.size>0,j:keys.Space||keys.ArrowUp||keys.KeyW||hold.J.size>0};inp.jp=inp.j&&!jprev;jprev=inp.j;
    step(W,inp,dt);tm+=dt*1000;const p=W.p;
    if(W.jumped){W.jumped=0;SH.tone(520,.12,'square',.05,820)}
    if(W.coin){W.coin=0;SH.tone(1040,.07,'triangle',.08,1560);burst(p.x,p.y-20,'#ffd23f',5)}
    if(W.stomp){W.stomp=0;SH.tone(300,.1,'square',.07,120);burst(p.x,p.y,'#b07cff',10)}
    if(W.spring){W.spring=0;SH.tone(400,.2,'sine',.08,1100)}
    if(W.cpNew){W.cpNew=0;SH.tone(660,.15,'triangle',.08,990);flash=1}
    if(W.hurt){SH.tone(150,.3,'sawtooth',.1,60);burst(p.x,p.y-14,'#ff5f7e',14);W.lives--;if(W.lives<=0){over();return}respawn(W)}
    if(W.won){win()}}
  function over(){mode='over';s.show('Keine Herzen mehr','Das war knapp! Versuch es gleich nochmal.',[['Nochmal',()=>load(lvl)]])}
  function win(){mode='done';SH.jingle();const coins=W.got.size,secs=Math.round(tm/1000),score=Math.max(1,coins*100+Math.max(0,(M.par-secs))*15+(dif==='l'?0:W.lives*200)),b=best();if(!b[lvl]||score>b[lvl]){b[lvl]=score;SH.store.set('jr.'+dif,b)}chips();
    const fk=Math.round((8+lvl*3+coins/3)*{l:.6,m:1,s:1.5}[dif]),nxt=lvl<LV.length-1;
    api.finish({board:SH.bid('jr'+lvl,dif),boardName:'Sprungland: '+M.name+' · '+SH.dname(dif),score,label:coins+' von '+M.coins.length+' Münzen · '+secs+' s',headline:coins===M.coins.length?'Alle Münzen!':'Geschafft!',funken:fk},()=>load(lvl),nxt?['Nächstes Level',()=>load(lvl+1)]:null)}
  const TH=[['#5aa8ff','#cdeeff','#58b84a','#8a5a3a'],['#ff9a5a','#ffe0b0','#c9a14a','#8a4a2a'],['#2a2a6a','#6a5ab8','#6a6ad0','#33336a'],['#552244','#aa5566','#8a8a99','#44444f'],['#3aa0a0','#bff0e0','#3fb3a0','#2a6a66'],['#1a1a4a','#7a5ab8','#cfd6ff','#555a8a']];
  function blob(x,y,t){c.save();c.translate(x,y);const sq=1+Math.sin(t*8)*.06;c.scale(1/sq,sq);c.fillStyle='#b07cff';c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(-14,-24,0,-24);c.quadraticCurveTo(14,-24,13,0);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-5,-13,4,0,7);c.arc(5,-13,4,0,7);c.fill();c.fillStyle='#1a1033';c.beginPath();c.arc(-4,-12,2,0,7);c.arc(6,-12,2,0,7);c.fill();c.restore()}
  function draw(now){s.begin();const t=now/1000,p=W.p,th=TH[M.th%TH.length];
    const tgt=Math.max(0,Math.min(M.W*T-VW,p.x-VW*.42));camx+=(tgt-camx)*.12;if(mode==='ready')camx=0;const cx=Math.round(camx);
    const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,th[0]);g.addColorStop(1,th[1]);c.fillStyle=g;c.fillRect(0,0,VW,VH);
    c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<6;i++){const x=((i*260-cx*.2)%(VW+260)+VW+260)%(VW+260)-130;c.beginPath();c.ellipse(x,60+i%3*40,50,16,0,0,7);c.fill()}
    c.fillStyle=th[2];c.globalAlpha=.35;for(let i=0;i<5;i++){const x=i*240-(cx*.4%240);c.beginPath();c.moveTo(x-120,VH-90);c.quadraticCurveTo(x,VH-260+i%2*60,x+140,VH-90);c.fill()}c.globalAlpha=1;
    c.save();c.translate(-cx,0);
    const c0=Math.max(0,Math.floor(cx/T)),c1=Math.min(M.W-1,c0+Math.ceil(VW/T)+1);
    for(let r=0;r<12;r++)for(let q=c0;q<=c1;q++){const ch=M.g[r][q],x=q*T,y=r*T;
      if(ch==='#'){const top=r===0||M.g[r-1][q]!=='#';c.fillStyle=th[3];c.fillRect(x,y,T,T);c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x,y+T-4,T,4);c.fillRect(x+T-3,y,3,T);if(top){c.fillStyle=th[2];c.fillRect(x,y,T,9);c.fillStyle='rgba(255,255,255,.28)';c.fillRect(x,y,T,3)}}
      else if(ch==='^'){c.fillStyle='#e8e8f4';for(let k=0;k<3;k++){c.beginPath();c.moveTo(x+k*10+2,y+T);c.lineTo(x+k*10+7,y+8);c.lineTo(x+k*10+12,y+T);c.fill()}c.fillStyle='#ff5f7e';c.fillRect(x,y+T-4,T,4)}
      else if(ch==='B'){c.fillStyle='#ff5f7e';c.beginPath();c.roundRect?c.roundRect(x+2,y+14,T-4,T-14,6):c.rect(x+2,y+14,T-4,T-14);c.fill();c.fillStyle='#fff';c.fillRect(x+6,y+8,T-12,6);c.strokeStyle='#c8c8d8';c.lineWidth=3;c.beginPath();c.moveTo(x+8,y+14);c.lineTo(x+24,y+14);c.stroke()}}
    M.cps.forEach((q,i)=>{const x=q.c*T+T/2,y=(q.r+1)*T,on=W.cps.has(i);c.fillStyle='#d8d8e8';c.fillRect(x-2,y-46,4,46);c.fillStyle=on?'#7be36a':'#8a86b0';c.beginPath();c.moveTo(x+2,y-46);c.lineTo(x+24,y-38);c.lineTo(x+2,y-30);c.fill()});
    {const x=M.gx*T+T/2,y=(M.gy+1)*T;c.fillStyle='#fff';c.fillRect(x-3,y-90,5,90);const w=Math.sin(t*5)*4;c.fillStyle='#ffd23f';c.beginPath();c.moveTo(x+2,y-90);c.lineTo(x+40,y-76+w);c.lineTo(x+2,y-62);c.fill();c.fillStyle='#ff4d6d';c.beginPath();c.arc(x,y-92,6,0,7);c.fill()}
    M.coins.forEach((q,i)=>{if(W.got.has(i))return;const x=q.c*T+T/2,y=q.r*T+T/2+Math.sin(t*4+i)*2,sx=Math.abs(Math.cos(t*4+i*.7));if(x<cx-20||x>cx+VW+20)return;c.save();c.translate(x,y);c.scale(.3+.7*sx,1);c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,9,0,7);c.fill();c.strokeStyle='#c08a10';c.lineWidth=2;c.stroke();c.fillStyle='#fff3b0';c.beginPath();c.arc(-2,-3,3,0,7);c.fill();c.restore()});
    for(const e of W.en)if(!e.dead&&e.x>cx-40&&e.x<cx+VW+40)blob(e.x,e.y,t+e.x*.01);
    for(const q of parts){c.globalAlpha=Math.max(0,q.l*1.6);c.fillStyle=q.col;c.beginPath();c.arc(q.x,q.y,4,0,7);c.fill()}c.globalAlpha=1;
    if(!(p.inv>0&&Math.sin(t*30)>0)){const sk=SH.skin(),air=!p.on,sq=air?1+Math.min(.12,Math.abs(p.vy)*.0001):1;c.save();c.translate(p.x,p.y);c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.ellipse(0,0,10,3,0,0,7);c.fill();c.scale(1/sq,sq);SH.hero(c,0,-15,15,sk,{t,look:[p.face,air?-.3:0],blink:(t%4)<.1});c.restore()}
    c.restore();
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect?c.roundRect(10,10,230,34,10):c.rect(10,10,230,34);c.fill();c.font='400 20px "Lilita One",Nunito';c.textBaseline='middle';c.fillStyle='#ffd23f';c.fillText('● '+W.got.size+'/'+M.coins.length,22,28);c.fillStyle='#ff5f7e';c.fillText(dif==='l'?'♥ ∞':'♥'.repeat(Math.max(0,W.lives)),112,28);c.fillStyle='#fff';c.font='700 14px Nunito';c.fillText(Math.round(tm/1000)+' s',200,28)}
  /* Eingabe */
  pad.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');hold[b.dataset.k].add(e.pointerId)});
  const relp=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;hold[b.dataset.k].delete(e.pointerId);if(!hold[b.dataset.k].size)b.classList.remove('on')};
  for(const ev of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,relp);pad.addEventListener('contextmenu',e=>e.preventDefault());
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(mode==='play'){acc+=dt;while(acc>=1/120&&mode==='play'){sim(1/120);acc-=1/120}}
    for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=800*dt;q.l-=dt}parts=parts.filter(q=>q.l>0);
    draw(now);raf=requestAnimationFrame(f)})}
  SH.diffBar(dbox,'jumprun',d=>{dif=d;load(lvl)});
  s.onfit=()=>draw(performance.now());
  load(0);loop();
  return{key(e,down){if(['ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD','KeyW','Space'].includes(e.code)){keys[e.code]=down;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);s.ro&&s.ro.disconnect()}};
 }});
}
