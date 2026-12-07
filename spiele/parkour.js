/* Würfelsprung: Parkour über schwebende Würfel-Inseln (Pseudo-3D) */
{
const corners=(x,y)=>{const r=.25;return[[x-r,y-r],[x+r,y-r],[x-r,y+r],[x+r,y+r]]};
/*PHY*/
const PK={SPEED:3.6,JV:7.8,G:22,R:.25,STEP:.35,COY:.1};
const P=(x,y,w,d,z)=>({x,y,w,d,z});
const LV=[
 {name:'Hüpfwiese',th:0,pl:[P(0,0,3,3,1),P(4,0,3,3,1),P(8,0,3,3,1),P(12,0,3,3,1)],start:[1,1],goal:[13,1],cps:[],coins:[[5,1],[9,1]]},
 {name:'Treppe',th:1,pl:[P(0,0,3,3,1),P(4,0,3,3,2),P(8,0,3,3,3),P(12,0,3,3,4),P(16,0,3,3,5)],start:[1,1],goal:[17,1],cps:[[9,1]],coins:[[5,1],[13,1]]},
 {name:'Zickzack',th:2,pl:[P(0,0,3,3,1),P(4,2,3,3,1),P(8,0,3,3,2),P(12,2,3,3,2),P(16,0,3,3,3),P(20,2,3,3,3)],start:[1,1],goal:[21,3],cps:[[9,1]],coins:[[5,3],[13,3],[17,1]]},
 {name:'Türme',th:3,pl:[P(0,0,3,3,1),P(4,0,2,2,2),P(7,1,2,2,3),P(10,0,2,2,2),P(13,1,2,2,3),P(16,0,2,2,4),P(19,1,2,2,3),P(22,0,3,3,2)],start:[1,1],goal:[23,1],cps:[[8,2],[17,1]],coins:[[5,1],[11,1],[14,2]]},
 {name:'Wendeltreppe',th:4,pl:[P(0,0,3,3,1),P(4,0,3,3,1),P(8,0,3,3,2),P(8,4,3,3,3),P(8,8,3,3,4),P(4,8,3,3,5),P(0,8,3,3,6),P(0,4,3,3,7),P(4,4,3,3,8)],start:[1,1],goal:[5,5],cps:[[9,5],[1,9]],coins:[[9,1],[9,9],[1,5]]},
 {name:'Die lange Reise',th:5,pl:[P(0,0,3,3,1),P(4,0,2,2,1),P(7,0,2,2,2),P(10,1,2,2,2),P(13,0,2,2,3),P(13,3,2,2,4),P(10,5,2,2,5),P(7,6,2,2,5),P(4,5,2,2,6),P(1,5,2,2,7),P(1,8,2,2,7),P(4,9,2,2,8),P(7,9,2,2,8),P(10,9,3,3,9)],start:[1,1],goal:[11,10],cps:[[11,2],[10,6],[2,6],[5,10]],coins:[[8,1],[14,4],[5,6],[8,10]]}
];
function build(L){const W=Math.max(...L.pl.map(p=>p.x+p.w))+1,H=Math.max(...L.pl.map(p=>p.y+p.d))+1,g=[];for(let y=0;y<H;y++)g.push(new Array(W).fill(0));
  for(const p of L.pl)for(let y=p.y;y<p.y+p.d;y++)for(let x=p.x;x<p.x+p.w;x++)g[y][x]=Math.max(g[y][x],p.z);
  return{...L,g,W,H}}
const hAt=(B,x,y)=>{const cx=Math.floor(x),cy=Math.floor(y);return cx<0||cy<0||cx>=B.W||cy>=B.H?0:B.g[cy][cx]};
function blocked(B,x,y,z){for(const[a,b]of corners(x,y))if(hAt(B,a,b)>z+PK.STEP)return true;return false}
function ground(B,x,y,z){let m=-99;for(const[a,b]of corners(x,y)){const h=hAt(B,a,b);if(h>0&&h<=z+PK.STEP&&h>m)m=h}return m}
function newState(B){return{x:B.start[0]+.5,y:B.start[1]+.5,z:B.g[B.start[1]][B.start[0]],vz:0,coy:0,on:true,falls:0,rx:B.start[0]+.5,ry:B.start[1]+.5,rz:B.g[B.start[1]][B.start[0]]}}
function step(B,S,inp,dt){
  const nx=S.x+inp.ax*PK.SPEED*dt,ny=S.y+inp.ay*PK.SPEED*dt;
  if(!blocked(B,nx,S.y,S.z))S.x=nx;if(!blocked(B,S.x,ny,S.z))S.y=ny;
  S.vz-=PK.G*dt;S.z+=S.vz*dt;
  const gr=ground(B,S.x,S.y,S.z);S.gr=gr;S.on=false;
  if(S.z<=gr&&S.vz<=0){S.z=gr;S.vz=0;S.on=true;S.coy=PK.COY}else S.coy-=dt;
  if(inp.jump&&S.coy>0){S.vz=PK.JV;S.coy=0;S.on=false;S.jumped=true}
  if(S.z<-6){S.falls++;S.x=S.rx;S.y=S.ry;S.z=S.rz;S.vz=0;S.fell=true}
  return S}
/*ENDPHY*/

const TH=[['#3fe0c5','#2fc4ab','#1c8a78','#146b5d'],['#5aa8ff','#4a95ea','#2a64b8','#1d4a8a'],['#ffb35c','#f0a04a','#b86a1f','#8a4e14'],['#c58bff','#b077f0','#7a47b8','#5a3390'],['#7be36a','#68cc58','#3f8a35','#2c6626'],['#ff7ac0','#ee66ae','#a83a7a','#7a2a58']];
const TW=64,TH2=32,HZ=26,VW=720,VH=440;
const fmt=ms=>{const s=ms/1000,m=Math.floor(s/60);return(m?m+':':'')+(s-m*60).toFixed(1).padStart(m?4:1,'0')+(m?'':' s')};
SH.add({id:'parkour',name:'Würfelsprung',color:'#3fe0c5',tag:'Parkour',
 desc:'Hüpf über schwebende Würfel-Inseln bis zur Flagge. Sammle Kristalle und sei schneller als alle anderen.',
 help:'Mit dem Finger links auf dem Bildschirm ziehst du, wohin die Figur läuft. Mit dem Daumen rechts tippst du auf „Sprung“. Mit der Tastatur: Pfeile oder WASD (laufen entlang der Würfel-Kanten) und Leertaste. Fällst du runter, geht es zum letzten Checkpoint zurück.',
 boards:LV.map((l,i)=>({id:'wp'+i,name:'Würfelsprung: '+l.name})),
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#0f2a3a"/><g><path d="M40 120l30-15 30 15-30 15z" fill="#3fe0c5"/><path d="M40 120l30 15v22l-30-15z" fill="#1c8a78"/><path d="M100 120l30 15v22l-30-15z" fill="#146b5d"/><path d="M130 100l30-15 30 15-30 15z" fill="#5aa8ff"/><path d="M130 100l30 15v28l-30-15z" fill="#2a64b8"/><path d="M190 100l30 15v28l-30-15z" fill="#1d4a8a"/><path d="M220 70l30-15 30 15-30 15z" fill="#ffb35c"/><path d="M220 70l30 15v30l-30-15z" fill="#b86a1f"/><path d="M280 70l30 15v30l-30-15z" fill="#8a4e14"/></g><circle cx="160" cy="62" r="14" fill="#ff8a3d"/><circle cx="165" cy="58" r="4" fill="#fff"/><circle cx="166" cy="58" r="2" fill="#2a1250"/></svg>',
 mount(box,api){
  const q=null,s=SH.stage(box,VW,VH,{vh:66}),c=s.c;
  const bar=document.createElement('div');bar.className='pkbar';box.insertBefore(bar,s.el);
  if(!document.getElementById('pkcss')){const st=document.createElement('style');st.id='pkcss';st.textContent='.pkbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:10px}.pkl{display:flex;gap:6px;flex-wrap:wrap}.pkl button{min-height:40px;min-width:44px;padding:0 10px;background:var(--panel);color:var(--soft);box-shadow:inset 0 0 0 1px var(--line);font-size:15px}.pkl button.on{background:#fff;color:#1a1033}.pkl button small{display:block;font-size:9px;line-height:1;color:#e0a800}';document.head.appendChild(st)}
  const dbox=document.createElement('span'),lbox=document.createElement('div');lbox.className='pkl';bar.appendChild(dbox);bar.appendChild(lbox);
  let dif=SH.getDiff('parkour'),lvl=0,B,S,mode='ready',t0=0,ms=0,gems,cam={x:0,y:0},keys={},st={id:null,bx:0,by:0,x:0,y:0},jumpP=new Set(),jumpReq=0,raf=0,last=0,gone=false,pen=0,tick=0,safeT=0;
  const best=()=>SH.store.get('pk.'+dif,{});
  function chips(){const b=best();lbox.innerHTML=LV.map((l,i)=>`<button data-l="${i}" class="${i===lvl?'on':''}" aria-label="Level ${i+1}: ${l.name}">${i+1}<small>${b[i]?fmt(b[i]):'&nbsp;'}</small></button>`).join('')}
  lbox.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){SH.click();load(+b.dataset.l)}});
  function load(i){lvl=Math.max(0,Math.min(LV.length-1,i));B=build(LV[lvl]);S=newState(B);gems=new Set();mode='ready';ms=0;pen=0;jumpReq=0;st.id=null;jumpP.clear();chips();cam.x=null;
    s.show('Level '+(lvl+1)+': '+B.name,'Lauf zur Flagge. Links ziehen = laufen, rechts tippen = springen.',[['Los geht’s!',()=>{mode='play';t0=performance.now();last=t0;s.hide()}]])}
  /* Eingabe */
  const pos=e=>s.pos(e);
  s.cv.style.touchAction='none';
  s.cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();s.cv.setPointerCapture(e.pointerId);const p=pos(e);
    if(p.x<VW*.55&&st.id===null){st={id:e.pointerId,bx:p.x,by:p.y,x:p.x,y:p.y}}else{jumpReq=.15;jumpP.add(e.pointerId)}});
  s.cv.addEventListener('pointermove',e=>{if(e.pointerId===st.id){const p=pos(e);st.x=p.x;st.y=p.y}});
  const up=e=>{if(e.pointerId===st.id)st.id=null;jumpP.delete(e.pointerId)};
  s.cv.addEventListener('pointerup',up);s.cv.addEventListener('pointercancel',up);
  function input(){let sx=0,sy=0;
    if(st.id!==null){const dx=st.x-st.bx,dy=st.y-st.by,d=Math.hypot(dx,dy);if(d>8){const k=Math.min(1,d/50);sx=dx/d*k;sy=dy/d*k}}
    const m=Math.hypot(sx,sy);if(m>1){sx/=m;sy/=m}
    const ax=(sx/(TW/2)+sy/(TH2/2))/2,ay=(sy/(TH2/2)-sx/(TW/2))/2,n=Math.hypot(ax,ay)||1,k=m?Math.min(1,m):0;
    let wx=m?ax/n*k:0,wy=m?ay/n*k:0;
    const kx=(keys.ArrowRight||keys.KeyD?1:0)-(keys.ArrowLeft||keys.KeyA?1:0),ky=(keys.ArrowDown||keys.KeyS?1:0)-(keys.ArrowUp||keys.KeyW?1:0);
    if(kx||ky){const d=Math.hypot(kx,ky);wx=kx/d;wy=ky/d}
    return{ax:wx,ay:wy,jump:jumpReq>0||keys.Space}}
  /* Spielschritt */
  function update(dt){if(mode!=='play')return;ms=performance.now()-t0+pen;
    const inp=input(),was=S.on;let n=Math.ceil(dt/(1/120));if(n>8)n=8;const h=dt/n;
    for(let i=0;i<n;i++){S.fell=false;S.jumped=false;step(B,S,inp,h);
      if(S.jumped){SH.tone(480,.12,'triangle',.07,820);jumpReq=0}
      if(S.fell){pen+=dif==='s'?3000:0;SH.tone(200,.25,'sawtooth',.1,90);toast()}}
    if(!was&&S.on&&S.vz===0)SH.tone(220,.05,'sine',.05);
    jumpReq=Math.max(0,jumpReq-dt);
    /* Respawn */
    if(S.on){const g=Math.floor(S.x),hh=B.g[Math.floor(S.y)]&&B.g[Math.floor(S.y)][g];
      if(dif==='l'){let all=true;for(const[a,b]of corners(S.x,S.y))if(hAt(B,a,b)<=0)all=false;if(all&&!(S.x-Math.floor(S.x)<.01)){S.rx=S.x;S.ry=S.y;S.rz=S.z}}
      for(const[cx,cy]of B.cps){if(Math.hypot(S.x-(cx+.5),S.y-(cy+.5))<.9&&(S.rx!==cx+.5||S.ry!==cy+.5)){S.rx=cx+.5;S.ry=cy+.5;S.rz=B.g[cy][cx];SH.tone(740,.1,'triangle',.08,1100)}}}
    /* Kristalle */
    B.coins.forEach(([cx,cy],i)=>{if(gems.has(i))return;if(Math.hypot(S.x-(cx+.5),S.y-(cy+.5))<.6&&Math.abs(S.z-B.g[cy][cx])<1.4){gems.add(i);SH.tone(880,.1,'triangle',.1,1320)}});
    /* Ziel */
    if(S.on&&Math.hypot(S.x-(B.goal[0]+.5),S.y-(B.goal[1]+.5))<.6)win()}
  function toast(){const d=document.createElement('div');d.className='toast';d.textContent='Gefallen! Zurück zum Checkpoint.';document.body.appendChild(d);setTimeout(()=>d.remove(),1400)}
  function win(){mode='done';SH.jingle();const t=Math.round(ms),b=best();if(!b[lvl]||t<b[lvl]){b[lvl]=t;SH.store.set('pk.'+dif,b)}chips();
    const fk=Math.round((10+lvl*4+gems.size*3)*{l:.6,m:1,s:1.5}[dif]),nxt=lvl<LV.length-1;
    api.finish({board:SH.bid('wp'+lvl,dif),boardName:'Würfelsprung: '+B.name+' · '+SH.dname(dif),score:Math.max(1,1000000-t),label:fmt(t)+' · '+gems.size+' von '+B.coins.length+' Kristallen',headline:gems.size===B.coins.length?'Alles eingesammelt!':'Geschafft!',funken:fk},()=>load(lvl),nxt?['Nächstes Level',()=>load(lvl+1)]:null)}
  /* Zeichnen */
  const pr=(x,y,z)=>[(x-y)*TW/2+cam.x0,(x+y)*TH2/2-z*HZ+cam.y0];
  function poly(pts,fill){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill()}
  function draw(now){s.begin();c.clearRect(0,0,VW,VH);const tt=now/1000,T=TH[B.th%TH.length];
    const g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#10204a');g.addColorStop(1,'#2a1458');c.fillStyle=g;c.fillRect(0,0,VW,VH);
    for(let i=0;i<30;i++){const x=(i*97%VW),y=(i*53%VH);c.fillStyle='rgba(255,255,255,'+(.2+.3*((i*7)%3)/3)+')';c.fillRect(x,y,2,2)}
    const target=[(S.x-S.y)*TW/2,(S.x+S.y)*TH2/2-S.z*HZ*.6];if(cam.x===null){cam.x=target[0];cam.y=target[1]}cam.x+=(target[0]-cam.x)*.08;cam.y+=(target[1]-cam.y)*.08;cam.x0=VW/2-cam.x;cam.y0=VH/2-cam.y;
    const cells=[];for(let y=0;y<B.H;y++)for(let x=0;x<B.W;x++)if(B.g[y][x]>0)cells.push([x,y]);cells.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[1]-b[1]);
    const pk=S.x+S.y;let drawn=false;
    const player=()=>{const[px,py]=pr(S.x,S.y,S.z);
      if(S.gr>-90){const[sx,sy]=pr(S.x,S.y,Math.max(S.gr,-2));c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(sx,sy,15,7,0,0,7);c.fill()}
      const sq=S.on?1:1+Math.min(.12,Math.abs(S.vz)*.012);SH.hero(c,px,py-18,18,SH.skin(),{t:tt,look:[1,Math.max(-1,Math.min(1,-S.vz/8))],blink:(tt%4)<.1,sad:mode==='done'?false:S.z<-1})};
    for(const[x,y]of cells){
      if(!drawn&&x+y+1>pk+.001){player();drawn=true}
      const h=B.g[y][x],hx=x+1<B.W?B.g[y][x+1]:0,hy=y+1<B.H?B.g[y+1][x]:0,dr=Math.min(h-hx,3),dl=Math.min(h-hy,3);
      if(dr>0){const p=[pr(x+1,y,h),pr(x+1,y+1,h),pr(x+1,y+1,h-dr),pr(x+1,y,h-dr)];const gr=c.createLinearGradient(0,p[0][1],0,p[2][1]);gr.addColorStop(0,T[2]);gr.addColorStop(1,'rgba(10,6,40,.9)');poly(p,gr)}
      if(dl>0){const p=[pr(x,y+1,h),pr(x+1,y+1,h),pr(x+1,y+1,h-dl),pr(x,y+1,h-dl)];const gr=c.createLinearGradient(0,p[0][1],0,p[2][1]);gr.addColorStop(0,T[3]);gr.addColorStop(1,'rgba(10,6,40,.9)');poly(p,gr)}
      poly([pr(x,y,h),pr(x+1,y,h),pr(x+1,y+1,h),pr(x,y+1,h)],(x+y)&1?T[0]:T[1]);
      const isG=x===B.goal[0]&&y===B.goal[1];
      if(isG){const[gx,gy]=pr(x+.5,y+.5,h);c.strokeStyle='#ffd23f';c.lineWidth=4;c.setLineDash([8,6]);c.beginPath();c.ellipse(gx,gy,24,12,0,0,7);c.stroke();c.setLineDash([]);c.fillStyle='#ffd23f';c.fillRect(gx-2,gy-46,4,46);c.beginPath();c.moveTo(gx+2,gy-46);c.lineTo(gx+26,gy-38);c.lineTo(gx+2,gy-30);c.fill()}
      for(const[cx,cy]of B.cps)if(cx===x&&cy===y){const[gx,gy]=pr(x+.5,y+.5,h),on=Math.abs(S.rx-(x+.5))<.01&&Math.abs(S.ry-(y+.5))<.01;c.fillStyle=on?'#3fe0c5':'#8a86b0';c.fillRect(gx-1.5,gy-30,3,30);c.beginPath();c.moveTo(gx+1.5,gy-30);c.lineTo(gx+18,gy-24);c.lineTo(gx+1.5,gy-18);c.fill()}
      B.coins.forEach(([cx,cy],i)=>{if(gems.has(i)||cx!==x||cy!==y)return;const[gx,gy]=pr(x+.5,y+.5,h+.5+Math.sin(tt*3+i)*.1);c.fillStyle='#3fe0c5';c.beginPath();c.moveTo(gx,gy-13);c.lineTo(gx+9,gy);c.lineTo(gx,gy+13);c.lineTo(gx-9,gy);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.moveTo(gx,gy-13);c.lineTo(gx+9,gy);c.lineTo(gx,gy);c.closePath();c.fill()})}
    if(!drawn)player();
    /* HUD */
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect?c.roundRect(10,10,200,34,10):c.rect(10,10,200,34);c.fill();c.fillStyle='#fff';c.font='400 20px "Lilita One",Nunito';c.textBaseline='middle';c.fillText('⏱ '+fmt(mode==='ready'?0:ms),22,28);c.fillStyle='#3fe0c5';c.fillText('◆ '+gems.size+'/'+B.coins.length,134,28);
    if(mode==='play'){ /* Steuerung zeigen */
      if(st.id!==null){c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.arc(st.bx,st.by,40,0,7);c.stroke();const dx=st.x-st.bx,dy=st.y-st.by,d=Math.min(40,Math.hypot(dx,dy)),a=Math.atan2(dy,dx);c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(st.bx+Math.cos(a)*d,st.by+Math.sin(a)*d,18,0,7);c.fill()}
      else{c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.arc(90,VH-80,40,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.font='700 13px Nunito';c.textAlign='center';c.fillText('ziehen',90,VH-80);c.textAlign='left'}
      c.fillStyle=jumpReq>0?'rgba(255,210,63,.7)':'rgba(255,255,255,.16)';c.beginPath();c.arc(VW-90,VH-80,46,0,7);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.font='400 20px "Lilita One",Nunito';c.textAlign='center';c.fillText('Sprung',VW-90,VH-80);c.textAlign='left'}}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;update(dt);draw(now);raf=requestAnimationFrame(f)})}
  SH.diffBar(dbox,'parkour',d=>{dif=d;load(lvl)});
  load(0);loop();
  return{key(e,down){if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space'].includes(e.code)){keys[e.code]=down;if(down&&e.code==='Space')jumpReq=.15}},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);s.ro&&s.ro.disconnect()}};
 }});
}
