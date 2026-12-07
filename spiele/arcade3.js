/* Arcade-Klassiker, Etappe 2: Krümeljagd (Labyrinth mit Verfolgern), Wühlmaus-Wirbel (Maulwurf-Schlagen), Funkenflipper (Flipper) */
{
const CSS_ID='ar3css';
function css(){if(document.getElementById(CSS_ID))return;const st=document.createElement('style');st.id=CSS_ID;st.textContent='.arpad3{display:flex;gap:12px;justify-content:center;margin-top:12px;touch-action:none;user-select:none;-webkit-user-select:none}.arpad3 button{height:74px;min-width:84px;flex:1;max-width:170px;font-size:30px;border-radius:20px;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),0 5px 0 rgba(0,0,0,.3);touch-action:none}.arpad3 button small{display:block;font-size:12px;font-weight:800;margin-top:-4px}.arpad3 button.on{background:var(--ink);color:var(--panel);transform:translateY(3px)}.arpad3.dp{display:grid;grid-template-columns:repeat(3,84px);grid-template-rows:repeat(2,64px);justify-content:center}.arpad3.dp button{height:100%;min-width:0;max-width:none;flex:none}.arpad3.dp .u{grid-column:2;grid-row:1}.arpad3.dp .l{grid-column:1;grid-row:2}.arpad3.dp .d{grid-column:2;grid-row:2}.arpad3.dp .r{grid-column:3;grid-row:2}';document.head.appendChild(st)}
function pad(box,defs,down,up,cls=''){const d=document.createElement('div');d.className='arpad3 '+cls;d.innerHTML=defs.map(([t,k,c,l])=>`<button type="button" class="${c||''}" data-k="${k}" aria-label="${l||k}">${t}</button>`).join('');box.appendChild(d);
  d.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');down(b.dataset.k)});
  const rl=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;b.classList.remove('on');up&&up(b.dataset.k)};for(const ev of['pointerup','pointercancel','lostpointercapture'])d.addEventListener(ev,rl);d.addEventListener('contextmenu',e=>e.preventDefault());return d}
function runLoop(upd,drw){let raf=0,last=0,gone=false;const f=now=>{if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;upd(dt);drw(now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return{stop(){gone=true;cancelAnimationFrame(raf)}}}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
const hud=(c,t,x,y,col='#fff',al='left',sz=22)=>{c.font='400 '+sz+'px "Lilita One",Nunito';c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(t,x,y);c.textAlign='left'};

/*MAZE*/
const MZ=['#############','#o....#....o#','#.##.###.##.#','#.#.......#.#','#...##.##...#','###.#...#.###','#...#.G.#...#','###.#...#.###','#...##.##...#','#.#.......#.#','#.##.###.##.#','#o...P#....o#','#############'];
const DX=[1,0,-1,0],DY=[0,1,0,-1];
const open=(x,y)=>y>=0&&y<MZ.length&&x>=0&&x<MZ[0].length&&MZ[y][x]!=='#';
/*ENDMAZE*/

SH.add({id:'kruemel',name:'Krümeljagd',color:'#ffb43a',tag:'Labyrinth',cat:'arcade',
 desc:'Friss alle Krümel im Labyrinth und lass dich nicht von den Wuscheln fangen. Mit einem Stern drehst du den Spieß um.',
 help:'Wische in die Richtung, in die du laufen willst, oder nutze die Pfeil-Knöpfe. Am Computer: Pfeile oder WASD. Alle Krümel fressen, dann geht es weiter. Mit einem Stern werden die Wuschel blau und du kannst sie fressen.',
 boards:[{id:'kruemel',name:'Krümeljagd'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1a1245"/><g fill="none" stroke="#5a4ad8" stroke-width="6" stroke-linecap="round"><path d="M30 40h120M170 40h120M30 140h120M170 140h120M90 40v100M230 40v100"/></g><g fill="#ffe9a8"><circle cx="60" cy="90" r="4"/><circle cx="120" cy="90" r="4"/><circle cx="190" cy="90" r="4"/><circle cx="260" cy="90" r="4"/></g><circle cx="150" cy="90" r="18" fill="#ff7a2f"/><circle cx="156" cy="84" r="5" fill="#fff"/><path d="M230 70c0-18 28-18 28 0v22h-6l-4-5-4 5-4-5-4 5h-6z" fill="#b07cff"/></svg>',
 mount(box,api){css();
  const CW=MZ[0].length,CH=MZ.length,T=34,W=CW*T,H=CH*T+40,s=SH.stage(box,W,H,{vh:64}),c=s.c;let dif=SH.getDiff('kruemel');SH.diffBar(box,'kruemel',d=>{dif=d;reset()});
  const SP={l:{p:5,g:3.5,n:2},m:{p:5.4,g:4.3,n:3},s:{p:5.6,g:5,n:4}};
  let g,pl,gh,dots,score,lives,lvl,mode,want=0,fright=0,gone=false,keys={},parts=[],t0=0,sw=null;
  function mkEnt(x,y,d){return{x,y,nx:x,ny:y,f:1,d}}
  function pos(e){return{x:e.x+(e.nx-e.x)*Math.min(1,e.f),y:e.y+(e.ny-e.y)*Math.min(1,e.f)}}
  function rows(){let P,G;dots=new Set();for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const ch=MZ[y][x];if(ch==='P')P=[x,y];if(ch==='G')G=[x,y];if(ch==='.'||ch==='o')dots.add(x+','+y)}return{P,G}}
  function place(){const{P,G}=g;pl=mkEnt(P[0],P[1],0);pl.f=1;want=0;gh=[];for(let i=0;i<SP[dif].n;i++){const e=mkEnt(G[0],G[1],i%2?0:2);e.col=['#b07cff','#5ad1ff','#ff7ac0','#7be36a'][i];e.wait=1.2+i*1.6;e.i=i;e.eat=0;gh.push(e)}fright=0}
  function reset(){g=rows();score=0;lives=dif==='l'?5:3;lvl=1;place();mode='ready';s.show('Krümeljagd','Friss alle Krümel! Weich den Wuscheln aus. Ein Stern macht dich stark.',[['Los geht’s!',()=>{s.hide();mode='play'}]])}
  function pickDir(e,tx,ty,rand){const opts=[];for(let d=0;d<4;d++){if(!open(e.nx+DX[d],e.ny+DY[d]))continue;if(d===(e.d+2)%4&&e.nx!==undefined)continue;opts.push(d)}if(!opts.length)return(e.d+2)%4;if(rand)return opts[Math.random()*opts.length|0];
    opts.sort((a,b)=>(Math.hypot(e.nx+DX[a]-tx,e.ny+DY[a]-ty))-(Math.hypot(e.nx+DX[b]-tx,e.ny+DY[b]-ty)));return opts[0]}
  function stepEnt(e,dt,sp,choose){e.f+=sp*dt;while(e.f>=1){e.f-=1;e.x=e.nx;e.y=e.ny;const d=choose(e);if(d<0){e.f=1;e.nx=e.x;e.ny=e.y;break}e.d=d;e.nx=e.x+DX[d];e.ny=e.y+DY[d]}}
  function lose(){lives--;SH.tone(160,.4,'sawtooth',.1,50);for(let i=0;i<14;i++)parts.push({x:pos(pl).x*T+T/2,y:pos(pl).y*T+T/2+40,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,l:.6,col:'#ff9548'});if(lives<=0){mode='over';setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('kruemel',dif),boardName:'Krümeljagd · '+SH.dname(dif),score,label:score+' Punkte · Runde '+lvl,headline:lvl>1?'Krümelkönig!':'Gefangen!',funken:Math.round((score/70+lvl*3)*{l:.6,m:1,s:1.5}[dif])},reset)},600)}else{place();mode='pause';setTimeout(()=>{if(mode==='pause')mode='play'},900)}}
  function upd(dt){for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);if(mode!=='play')return;fright=Math.max(0,fright-dt);
    const dd=keys.ArrowRight||keys.KeyD?0:keys.ArrowDown||keys.KeyS?1:keys.ArrowLeft||keys.KeyA?2:keys.ArrowUp||keys.KeyW?3:-1;if(dd>=0)want=dd+1;
    const spd=SP[dif].p*(1+(lvl-1)*.03);
    /* Umkehren mitten im Feld */
    if(want&&(want-1)===(pl.d+2)%4&&pl.f<1&&(pl.nx!==pl.x||pl.ny!==pl.y)){const ox=pl.x,oy=pl.y;pl.x=pl.nx;pl.y=pl.ny;pl.nx=ox;pl.ny=oy;pl.f=1-pl.f;pl.d=want-1}
    stepEnt(pl,dt,spd,e=>{const w=want-1;if(w>=0&&open(e.x+DX[w],e.y+DY[w]))return w;if(open(e.x+DX[e.d],e.y+DY[e.d]))return e.d;return -1});
    const pp=pos(pl),tx=Math.round(pp.x),ty=Math.round(pp.y),k=tx+','+ty;if(dots.has(k)&&Math.hypot(pp.x-tx,pp.y-ty)<.5){dots.delete(k);if(MZ[ty][tx]==='o'){fright=7;score+=50;SH.tone(300,.3,'sine',.08,700);for(const e of gh)e.d=(e.d+2)%4}else{score+=10;SH.tone(700+(score%20)*10,.03,'square',.03)}
      if(!dots.size){lvl++;score+=200;SH.tone(660,.3,'triangle',.08,990);g=rows();place();mode='pause';setTimeout(()=>{if(mode==='pause')mode='play'},900);return}}
    for(const e of gh){if(e.wait>0){e.wait-=dt;continue}const sp=SP[dif].g*(1+(lvl-1)*.04)*(fright>0?.6:1);
      stepEnt(e,dt,sp,en=>{const rand=fright>0||(en.i===2&&Math.random()<.5)||(en.i===3&&Math.random()<.35);let tx2=pp.x,ty2=pp.y;if(en.i===1){tx2+=DX[pl.d]*3;ty2+=DY[pl.d]*3}return pickDir(en,tx2,ty2,rand)});
      const gp=pos(e);if(Math.hypot(gp.x-pp.x,gp.y-pp.y)<.6){if(fright>0){score+=200;SH.tone(900,.15,'square',.07,300);const G=g.G;e.x=e.nx=G[0];e.y=e.ny=G[1];e.f=1;e.wait=2}else{lose();return}}}}
  function drw(t){s.begin();c.fillStyle='#120c33';c.fillRect(0,0,W,H);c.save();c.translate(0,40);
    for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){if(MZ[y][x]==='#'){c.fillStyle='#3a2aa8';rr(c,x*T+2,y*T+2,T-4,T-4,8);c.fill();c.fillStyle='rgba(255,255,255,.12)';rr(c,x*T+4,y*T+4,T-8,8,4);c.fill()}}
    for(const k of dots){const[x,y]=k.split(',').map(Number);if(MZ[y][x]==='o'){c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+t,r=i%2?5:11;c.lineTo(x*T+T/2+Math.cos(a)*r,y*T+T/2+Math.sin(a)*r)}c.fill()}else{c.fillStyle='#ffe9a8';c.beginPath();c.arc(x*T+T/2,y*T+T/2,3,0,7);c.fill()}}
    for(const e of gh){const p=pos(e),x=p.x*T+T/2,y=p.y*T+T/2,fr=fright>0;c.save();c.translate(x,y);c.fillStyle=fr?(fright<2&&Math.sin(t*20)>0?'#fff':'#3a6aff'):e.col;c.beginPath();c.moveTo(-13,12);c.lineTo(-13,-2);c.quadraticCurveTo(-13,-15,0,-15);c.quadraticCurveTo(13,-15,13,-2);c.lineTo(13,12);c.lineTo(8,8);c.lineTo(3,12);c.lineTo(-3,8);c.lineTo(-8,12);c.closePath();c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-5,-3,4,0,7);c.arc(5,-3,4,0,7);c.fill();c.fillStyle='#1a1033';c.beginPath();c.arc(-5+DX[e.d]*1.5,-3+DY[e.d]*1.5,2,0,7);c.arc(5+DX[e.d]*1.5,-3+DY[e.d]*1.5,2,0,7);c.fill();c.restore()}
    if(mode!=='over'){const p=pos(pl);c.save();c.translate(p.x*T+T/2,p.y*T+T/2);SH.hero(c,0,0,13,SH.skin(),{t,look:[DX[pl.d],DY[pl.d]],blink:(t%4)<.1});c.restore()}
    for(const q of parts){c.globalAlpha=Math.max(0,q.l*1.8);c.fillStyle=q.col;c.fillRect(q.x-3,q.y-40-3,6,6)}c.globalAlpha=1;c.restore();
    c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,W,40);hud(c,score+' Punkte',10,21);hud(c,'Runde '+lvl,W/2,21,'#ffd23f','center',19);hud(c,'♥'.repeat(Math.max(0,lives)),W-10,21,'#ff5f7e','right')}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;sw={x:e.clientX,y:e.clientY}});s.el.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.hypot(dx,dy)<14)return;want=1+(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))});
  pad(box,[['▲','3','u','hoch'],['◀','2','l','links'],['▼','1','d','runter'],['▶','0','r','rechts']],k=>{want=+k+1},null,'dp');
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(e,d){if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){keys={};if(d)keys[e.code]=1;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});

/* ---------- Wühlmaus-Wirbel ---------- */
SH.add({id:'muehl',name:'Wühlmaus-Wirbel',color:'#c58b6a',tag:'Reaktion',cat:'arcade',
 desc:'Die Wühlmäuse tauchen aus ihren Löchern auf. Tipp sie schnell an, aber lass die Kakteen in Ruhe!',
 help:'Tippe auf die Wühlmäuse, bevor sie wieder abtauchen. Goldene Mäuse geben extra Punkte. Wer einen Kaktus antippt, verliert Zeit. Du hast 40 Sekunden. Je schneller du bist, desto mehr Punkte gibt es.',
 boards:[{id:'muehl',name:'Wühlmaus-Wirbel'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#5b8a3a"/><g fill="#3a2518"><ellipse cx="70" cy="70" rx="38" ry="14"/><ellipse cx="160" cy="70" rx="38" ry="14"/><ellipse cx="250" cy="70" rx="38" ry="14"/><ellipse cx="70" cy="140" rx="38" ry="14"/><ellipse cx="160" cy="140" rx="38" ry="14"/><ellipse cx="250" cy="140" rx="38" ry="14"/></g><path d="M126 70c0-30 68-30 68 0z" fill="#9a6a4a"/><circle cx="148" cy="52" r="4" fill="#fff"/><circle cx="172" cy="52" r="4" fill="#fff"/><ellipse cx="160" cy="60" rx="7" ry="5" fill="#ff7ac0"/></svg>',
 mount(box,api){css();
  const W=420,H=520,s=SH.stage(box,W,H,{vh:64}),c=s.c;let dif=SH.getDiff('muehl');SH.diffBar(box,'muehl',d=>{dif=d;reset()});
  const holes=[];for(let r=0;r<4;r++)for(let q=0;q<3;q++)holes.push({x:70+q*140,y:150+r*85,m:null});
  const P={l:{up:1.5,gap:.75,cac:.12},m:{up:1.05,gap:.55,cac:.2},s:{up:.75,gap:.4,cac:.28}};
  let score,tl,mode,nextT,combo,parts,gone=false,tm=0,hits,miss,flash=0;
  function reset(){holes.forEach(h=>h.m=null);score=0;tl=40;nextT=.6;combo=0;parts=[];hits=0;miss=0;mode='ready';s.show('Wühlmaus-Wirbel','Tippe die Wühlmäuse an! Kakteen bitte nicht. Du hast 40 Sekunden.',[['Los geht’s!',()=>{s.hide();mode='play'}]])}
  function over(){mode='over';setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('muehl',dif),boardName:'Wühlmaus-Wirbel · '+SH.dname(dif),score,label:score+' Punkte · '+hits+' Treffer',headline:score>=400?'Wühlmaus-Meister!':'Zeit ist um!',funken:Math.round((score/30+hits/4)*{l:.6,m:1,s:1.5}[dif])},reset)},500)}
  function upd(dt){tm+=dt;for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);flash=Math.max(0,flash-dt);if(mode!=='play')return;tl-=dt;if(tl<=0){tl=0;return over()}
    for(const h of holes)if(h.m){h.m.t+=dt;if(h.m.t>h.m.life){if(!h.m.hit&&h.m.k!=='c')combo=0;h.m=null}}
    nextT-=dt;if(nextT<=0){const free=holes.filter(h=>!h.m);if(free.length){const h=free[Math.random()*free.length|0],r=Math.random(),k=r<P[dif].cac?'c':r<P[dif].cac+.1?'g':'m';h.m={k,t:0,life:P[dif].up*(k==='g'?.75:1)*(1-Math.min(.4,(40-tl)/100)),hit:0}}nextT=P[dif].gap*(.6+Math.random()*.8)*(1-Math.min(.4,(40-tl)/70))}}
  function tap(x,y){if(mode!=='play')return;for(const h of holes){if(h.m&&!h.m.hit&&Math.abs(x-h.x)<44&&y>h.y-70&&y<h.y+20){const m=h.m,up=Math.min(1,Math.min(m.t,m.life-m.t)*6);if(up<.3)continue;m.hit=1;if(m.k==='c'){score=Math.max(0,score-30);tl=Math.max(0,tl-2);combo=0;flash=.3;SH.tone(140,.25,'sawtooth',.1,60)}else{combo++;const pts=(m.k==='g'?50:10)+Math.min(20,combo*2)+Math.round((1-m.t/m.life)*10);score+=pts;hits++;SH.tone(m.k==='g'?1100:760,.08,'square',.06,m.k==='g'?1500:500);for(let i=0;i<8;i++)parts.push({x:h.x,y:h.y-30,vx:(Math.random()-.5)*240,vy:-Math.random()*240,l:.5,col:m.k==='g'?'#ffd23f':'#fff'})}m.t=m.life-.18;return}}}
  function drw(t){s.begin();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8ad0ff');g.addColorStop(.18,'#cdeeff');g.addColorStop(.19,'#6fae45');g.addColorStop(1,'#4f8a35');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(const h of holes){c.fillStyle='#3a2518';c.beginPath();c.ellipse(h.x,h.y,46,16,0,0,7);c.fill()
      if(h.m){const m=h.m,u=Math.min(1,Math.min(m.t,m.life-m.t)*6),oy=-u*52;c.save();c.beginPath();c.rect(h.x-60,h.y-90,120,90+2);c.clip();c.translate(h.x,h.y+(1-u)*40);
        if(m.k==='c'){c.fillStyle='#3fb34a';rr(c,-12,-60,24,66,10);c.fill();rr(c,-26,-44,14,26,6);c.fill();rr(c,12,-38,14,22,6);c.fill();c.fillStyle='#ffd23f';c.fillRect(-2,-62,4,6)}
        else{c.fillStyle=m.k==='g'?'#ffd23f':'#9a6a4a';c.beginPath();c.ellipse(0,-14,36,38,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-13,-30,7,0,7);c.arc(13,-30,7,0,7);c.fill();c.fillStyle='#1a1033';c.beginPath();c.arc(m.hit?-13:-12,-29,3,0,7);c.arc(m.hit?13:14,-29,3,0,7);c.fill();c.fillStyle='#ff7ac0';c.beginPath();c.ellipse(0,-17,8,6,0,0,7);c.fill();if(m.hit){c.fillStyle='#1a1033';c.font='700 18px Nunito';c.fillText('✕',-6,-36)}c.fillStyle='#fff';c.fillRect(-4,-12,3,9);c.fillRect(1,-12,3,9)}
        c.restore();c.fillStyle='#3a2518';c.beginPath();c.ellipse(h.x,h.y+2,46,10,0,0,Math.PI);c.fill()}}
    for(const p of parts){c.globalAlpha=Math.max(0,p.l*2);c.fillStyle=p.col;c.fillRect(p.x-3,p.y-3,6,6)}c.globalAlpha=1;
    if(flash>0){c.fillStyle='rgba(255,60,60,'+flash+')';c.fillRect(0,0,W,H)}
    c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,W,52);hud(c,score+' Punkte',12,26);c.fillStyle='#3a3a5a';c.fillRect(W-170,18,150,14);c.fillStyle=tl<8?'#ff5f7e':'#7be36a';c.fillRect(W-170,18,150*tl/40,14);if(combo>2)hud(c,'x'+combo,W/2,26,'#ffd23f','center',22)}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;e.preventDefault();const p=s.pos(e);tap(p.x,p.y)});
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(){},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});

/*PIN*/
const TW=360,TH=600;
const WALLS=[[[10,40],[10,470]],[[350,40],[350,470]],[[10,40],[70,8]],[[70,8],[290,8]],[[290,8],[350,40]],[[10,470],[96,540]],[[350,470],[264,540]],[[120,4],[240,4]]];
const BUMP=[{x:110,y:170,r:26},{x:250,y:170,r:26},{x:180,y:250,r:26},{x:90,y:330,r:18},{x:270,y:330,r:18}];
const FL=[{px:130,py:545,len:66,a0:.5,a1:-.5,dir:1},{px:230,py:545,len:66,a0:Math.PI-.5,a1:Math.PI+.5,dir:-1}];
function segHit(b,ax,ay,bx,by,rad,svx,svy,e){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=((b.x-ax)*dx+(b.y-ay)*dy)/l2;t=Math.max(0,Math.min(1,t));const cx=ax+dx*t,cy=ay+dy*t,ox=b.x-cx,oy=b.y-cy,d=Math.hypot(ox,oy),R=b.r+rad;if(d>=R||d<1e-6)return false;const nx=ox/d,ny=oy/d;b.x=cx+nx*R;b.y=cy+ny*R;const rvx=b.vx-(svx||0),rvy=b.vy-(svy||0),vn=rvx*nx+rvy*ny;if(vn<0){b.vx-=(1+e)*vn*nx;b.vy-=(1+e)*vn*ny}return true}
/*ENDPIN*/
SH.add({id:'flipper',name:'Funkenflipper',color:'#ff4d9a',tag:'Flipper',cat:'arcade',
 desc:'Lass die Kugel mit den Flippern nicht ins Loch fallen und sammle Punkte an den Funken-Bumpern.',
 help:'Die linke Seite des Spielfelds oder der linke Knopf bewegt den linken Flipper, die rechte Seite oder der rechte Knopf den rechten. Am Computer: Pfeile links und rechts oder A und D. Triff die runden Bumper für Punkte. Du hast drei Kugeln.',
 boards:[{id:'flipper',name:'Funkenflipper'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1a0f3c"/><circle cx="100" cy="60" r="22" fill="#ff4d9a"/><circle cx="200" cy="50" r="22" fill="#ffd23f"/><circle cx="150" cy="100" r="22" fill="#3fe0c5"/><path d="M80 160l60-20" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M240 160l-60-20" stroke="#fff" stroke-width="12" stroke-linecap="round"/><circle cx="210" cy="110" r="9" fill="#dfe8ff"/></svg>',
 mount(box,api){css();
  const s=SH.stage(box,TW,TH,{vh:68}),c=s.c;let dif=SH.getDiff('flipper');SH.diffBar(box,'flipper',d=>{dif=d;reset()});
  const G={l:900,m:1050,s:1200};let ball,fa,hold={L:0,R:0},keys={},score,balls,mode,pts=[],glow=[0,0,0,0,0],gone=false,t0=0,tilt=0,serveT=0;
  function serve(){ball={x:90+Math.random()*180,y:30,vx:(Math.random()-.5)*140,vy:60,r:9};serveT=0}
  function reset(){fa=[FL[0].a0,FL[1].a0];score=0;balls={l:5,m:3,s:3}[dif];serve();mode='ready';pts=[];s.show('Funkenflipper','Halte die Kugel im Spiel! Links und rechts tippen bewegt die Flipper.',[['Los geht’s!',()=>{s.hide();mode='play'}]])}
  function over(){mode='over';setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('flipper',dif),boardName:'Funkenflipper · '+SH.dname(dif),score,label:score+' Punkte',headline:score>=3000?'Flipper-Profi!':'Kugel verloren!',funken:Math.round((score/150)*{l:.6,m:1,s:1.5}[dif])},reset)},600)}
  function upd(dt){for(const p of pts){p.y-=40*dt;p.l-=dt}pts=pts.filter(p=>p.l>0);glow=glow.map(v=>Math.max(0,v-dt*3));if(mode!=='play')return;
    const L=keys.ArrowLeft||keys.KeyA||hold.L,R=keys.ArrowRight||keys.KeyD||hold.R,tgt=[L?FL[0].a1:FL[0].a0,R?FL[1].a1:FL[1].a0],prev=fa.slice();
    for(let i=0;i<2;i++){const d=tgt[i]-fa[i],st=22*dt;fa[i]=Math.abs(d)<st?tgt[i]:fa[i]+Math.sign(d)*st}
    const SUB=6,h=dt/SUB;for(let k=0;k<SUB;k++){ball.vy+=G[dif]*h;ball.x+=ball.vx*h;ball.y+=ball.vy*h;const sp=Math.hypot(ball.vx,ball.vy);if(sp>1300){ball.vx*=1300/sp;ball.vy*=1300/sp}
      for(const w of WALLS)segHit(ball,w[0][0],w[0][1],w[1][0],w[1][1],2,0,0,.55);
      BUMP.forEach((b,i)=>{const dx=ball.x-b.x,dy=ball.y-b.y,d=Math.hypot(dx,dy);if(d<b.r+ball.r){const nx=dx/d,ny=dy/d;ball.x=b.x+nx*(b.r+ball.r);ball.y=b.y+ny*(b.r+ball.r);const vn=ball.vx*nx+ball.vy*ny;if(vn<0){ball.vx-=2*vn*nx;ball.vy-=2*vn*ny}ball.vx+=nx*260;ball.vy+=ny*260;score+=i<3?100:50;glow[i]=1;pts.push({x:b.x,y:b.y-b.r,t:i<3?'+100':'+50',l:.8});SH.tone(500+i*120,.08,'square',.06,900)}});
      FL.forEach((f,i)=>{const a=fa[i],pa=prev[i]+(fa[i]-prev[i])*(k/SUB),ang=a,tx=f.px+Math.cos(ang)*f.len,ty=f.py+Math.sin(ang)*f.len,om=(fa[i]-prev[i])/dt;const rx=ball.x-f.px,ry=ball.y-f.py;segHit(ball,f.px,f.py,tx,ty,7,-om*ry,om*rx,.45)})}
    if(ball.y>TH+20){balls--;SH.tone(160,.4,'sawtooth',.1,50);if(balls<=0)over();else{serve()}}
    if(ball.y<-20){ball.y=20;ball.vy=Math.abs(ball.vy)}}
  function drw(t){s.begin();const g=c.createLinearGradient(0,0,0,TH);g.addColorStop(0,'#2a1458');g.addColorStop(1,'#14092e');c.fillStyle=g;c.fillRect(0,0,TW,TH);
    c.strokeStyle='#ff4d9a';c.lineWidth=5;c.lineCap='round';for(const w of WALLS){if(w[0][1]===4)continue;c.beginPath();c.moveTo(w[0][0],w[0][1]);c.lineTo(w[1][0],w[1][1]);c.stroke()}
    BUMP.forEach((b,i)=>{const col=['#ff4d9a','#ffd23f','#3fe0c5','#b07cff','#5aa8ff'][i];c.save();c.shadowColor=col;c.shadowBlur=8+glow[i]*26;c.fillStyle=col;c.beginPath();c.arc(b.x,b.y,b.r+glow[i]*4,0,7);c.fill();c.restore();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(b.x-b.r*.3,b.y-b.r*.3,b.r*.35,0,7);c.fill()});
    c.lineWidth=14;c.strokeStyle='#e8e4ff';FL.forEach((f,i)=>{c.beginPath();c.moveTo(f.px,f.py);c.lineTo(f.px+Math.cos(fa[i])*f.len,f.py+Math.sin(fa[i])*f.len);c.stroke()});c.fillStyle='#ff4d9a';FL.forEach(f=>{c.beginPath();c.arc(f.px,f.py,9,0,7);c.fill()});
    c.save();c.translate(ball.x,ball.y);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(3,4,9,8,0,0,7);c.fill();const sk=SH.skin();SH.hero(c,0,0,ball.r+3,sk,{t,look:[ball.vx/400,ball.vy/400]});c.restore();
    for(const p of pts){c.globalAlpha=Math.max(0,p.l*1.5);hud(c,p.t,p.x,p.y,'#fff','center',18)}c.globalAlpha=1;
    c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,TW,0);hud(c,score+'',TW/2,60,'rgba(255,255,255,.9)','center',34);hud(c,'●'.repeat(Math.max(0,balls)),TW-16,590,'#dfe8ff','right',16)}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;e.preventDefault();const x=s.pos(e).x;(x<TW/2?hold:hold).L=x<TW/2?hold.L+1:hold.L;if(x<TW/2)hold.L=1;else hold.R=1;s.el.dataset.p=(s.el.dataset.p||'')+e.pointerId+(x<TW/2?'L':'R')+','});
  const rel=e=>{const m=(s.el.dataset.p||'').match(new RegExp(e.pointerId+'([LR]),'));if(m){hold[m[1]]=0;s.el.dataset.p=s.el.dataset.p.replace(m[0],'')}};for(const ev of['pointerup','pointercancel','pointerleave'])s.el.addEventListener(ev,rel);
  pad(box,[['◀','L','','linker Flipper'],['▶','R','','rechter Flipper']],k=>{hold[k]=1},k=>{hold[k]=0});
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(e,d){if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys[e.code]=d;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});
}
