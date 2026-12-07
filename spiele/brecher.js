/* Kristallbrecher: Ball und Brett gegen Kristallwände */
SH.add({id:'brecher',name:'Kristallbrecher',color:'#b07cff',
 desc:'Schieb das Brett, lass deinen Komet-Ball abprallen und zerschlag alle Kristalle. Jedes Level wird schneller.',
 help:'Brett bewegen: mit dem Finger oder der Maus übers Spielfeld fahren, oder <kbd>◀</kbd> <kbd>▶</kbd>. Ball losschicken: tippen oder <kbd>Leertaste</kbd>. Dunkle Kristalle brauchen zwei Treffer. Pause: <kbd>P</kbd>',
 boards:[{id:'brecher',name:'Kristallbrecher'}],
 art:`<svg viewBox="0 0 320 180"><defs><linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0f3c"/><stop offset="1" stop-color="#3a1670"/></linearGradient></defs><rect width="320" height="180" fill="url(#bg3)"/><g stroke="#0e0828" stroke-width="2">${[0,1,2,3].map(r=>[0,1,2,3,4,5,6].map(k=>(r===2&&(k===2||k===3))||(r===3&&k===5)?'':`<rect x="${22+k*40}" y="${18+r*20}" width="36" height="16" rx="4" fill="${['#ff5f7e','#ff9548','#ffd23f','#3fe0c5'][r]}"/>`).join('')).join('')}</g><rect x="120" y="158" width="80" height="10" rx="5" fill="#ff7a2f"/><circle cx="178" cy="118" r="9" fill="#ffc06a"/><circle cx="181" cy="115" r="2.5" fill="#fff"/><path d="M178 118 150 146" stroke="#ffd23f" stroke-width="3" stroke-dasharray="4 6" opacity=".7"/></svg>`,
 mount(box,api){
  let dif=SH.getDiff('brecher');SH.diffBar(box,'brecher',d=>{dif=d;reset()});
  const W=480,H=600,TOP=48,s=SH.stage(box,W,H,{vh:62}),COLS=['#ff5f7e','#ff9548','#ffd23f','#7be36a','#3fe0c5','#5aa8ff','#b07cff','#ff7ac0'];
  let pad,ball,bricks,score,lives,lvl,state,last,raf,keys={l:0,r:0},parts=[],trail=[],banner=0,gone=false;
  function build(){bricks=[];const cols=8,bw=54,bh=22,g=4,x0=(W-(cols*bw+(cols-1)*g))/2,rows=Math.min(8,4+lvl);
    for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){if(lvl>2&&(r+k)%5===0&&r>1)continue;const hp=(lvl>1&&r<Math.min(3,lvl-1))?2:1;bricks.push({x:x0+k*(bw+g),y:TOP+30+r*(bh+g),w:bw,h:bh,hp,col:COLS[r%COLS.length],pts:10+(rows-r)*5})}}
  const speed=()=>Math.min(640,(330+lvl*30)*{l:.85,m:1,s:1.15}[dif]);
  function serve(){ball={x:pad.x,y:pad.y-20,vx:0,vy:0,r:9,stuck:true}}
  function reset(){pad={x:W/2,y:H-40,w:{l:130,m:100,s:78}[dif],h:14,tx:W/2};score=0;lives={l:5,m:3,s:2}[dif];lvl=1;parts=[];trail=[];build();serve();state='ready';draw();
    s.show('Kristallbrecher','Fahr mit dem Finger übers Spielfeld, um das Brett zu bewegen. Tippen schickt den Ball los.',[['Los geht’s!',start]])}
  function start(){s.hide();state='play';last=performance.now();banner=1.4;loop()}
  function launch(){if(state==='play'&&ball.stuck){const sp=speed(),a=Math.random()*.6-.3;ball.vx=Math.sin(a)*sp;ball.vy=-Math.cos(a)*sp;ball.stuck=false;SH.tone(440,.07,'triangle',.08,660)}}
  function burst(x,y,col,n=12){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=60+Math.random()*200;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.7,c:col,r:2+Math.random()*3})}}
  function update(dt){
    if(keys.l)pad.tx=pad.x-600*dt;if(keys.r)pad.tx=pad.x+600*dt;
    pad.tx=Math.max(pad.w/2,Math.min(W-pad.w/2,pad.tx));pad.x+=(pad.tx-pad.x)*Math.min(1,dt*22);
    banner=Math.max(0,banner-dt);
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);
    for(const t of trail)t.life-=dt;trail=trail.filter(t=>t.life>0);
    if(state!=='play')return;
    if(ball.stuck){ball.x=pad.x;ball.y=pad.y-pad.h/2-ball.r-1;return}
    trail.push({x:ball.x,y:ball.y,life:.25});
    const n=4;for(let i=0;i<n;i++){ball.x+=ball.vx*dt/n;ball.y+=ball.vy*dt/n;const r=ball.r;
      if(ball.x<r){ball.x=r;ball.vx=Math.abs(ball.vx);SH.tone(300,.03,'square',.03)}
      if(ball.x>W-r){ball.x=W-r;ball.vx=-Math.abs(ball.vx);SH.tone(300,.03,'square',.03)}
      if(ball.y<TOP+r){ball.y=TOP+r;ball.vy=Math.abs(ball.vy);SH.tone(300,.03,'square',.03)}
      if(ball.vy>0&&ball.y+r>=pad.y-pad.h/2&&ball.y-r<pad.y+pad.h/2&&Math.abs(ball.x-pad.x)<pad.w/2+r){
        const hit=Math.max(-1,Math.min(1,(ball.x-pad.x)/(pad.w/2))),a=hit*1.05,sp=speed();ball.vx=Math.sin(a)*sp;ball.vy=-Math.cos(a)*sp;ball.y=pad.y-pad.h/2-r;SH.tone(520,.06,'triangle',.08);burst(ball.x,ball.y+r,'#ffd23f',5)}
      for(let j=0;j<bricks.length;j++){const b=bricks[j],cx=Math.max(b.x,Math.min(ball.x,b.x+b.w)),cy=Math.max(b.y,Math.min(ball.y,b.y+b.h)),dx=ball.x-cx,dy=ball.y-cy;
        if(dx*dx+dy*dy<r*r){if(Math.abs(dx)>Math.abs(dy))ball.vx=Math.sign(dx)*Math.abs(ball.vx);else ball.vy=(dy!==0?Math.sign(dy):-Math.sign(ball.vy))*Math.abs(ball.vy);
          b.hp--;if(b.hp<=0){bricks.splice(j,1);score+=b.pts;burst(b.x+b.w/2,b.y+b.h/2,b.col,14);SH.tone(700+Math.random()*300,.08,'triangle',.08);SH.hiss(.06,.05)}else{SH.tone(380,.06,'square',.05);burst(ball.x,ball.y,'#fff',4)}break}}}
    if(ball.y>H+ball.r){lives--;SH.tone(300,.4,'sawtooth',.1,80);if(lives<=0)return over();serve()}
    if(!bricks.length){lvl++;build();serve();banner=1.6;SH.jingle();score+=100}}
  function over(){state='over';draw();setTimeout(()=>{if(!gone&&state==='over')api.finish({board:SH.bid('brecher',dif),boardName:'Kristallbrecher · '+SH.dname(dif),score,label:score+' Punkte · Level '+lvl,headline:lvl>2?'Super gespielt!':'Ball weg!',funken:Math.floor(score/60)},reset)},700)}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();if(state==='play'||parts.length)raf=requestAnimationFrame(f)})}
  function draw(){if(!pad)return;const c=s.c,t=performance.now()/1000,sk=SH.skin();s.begin();
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#160b36');bg.addColorStop(1,'#3a1670');c.fillStyle=bg;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<14;i++){c.beginPath();c.arc((i*97)%W,(i*173+t*8)%H,1.5,0,7);c.fill()}
    c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,W,TOP);c.fillStyle='#fff';c.font='900 20px Nunito, sans-serif';c.fillText(score+' Punkte',14,31);
    c.textAlign='center';c.fillStyle='#b9a8e6';c.fillText('Level '+lvl,W/2,31);c.textAlign='left';
    for(let i=0;i<lives;i++)SH.hero(c,W-24-i*28,24,10,sk,{t});
    for(const b of bricks){c.fillStyle=b.hp>1?'#4a2a8a':b.col;c.beginPath();c.roundRect?c.roundRect(b.x,b.y,b.w,b.h,6):c.rect(b.x,b.y,b.w,b.h);c.fill();
      c.fillStyle=b.hp>1?'rgba(255,255,255,.2)':'rgba(255,255,255,.4)';c.beginPath();c.moveTo(b.x+4,b.y+4);c.lineTo(b.x+b.w-8,b.y+4);c.lineTo(b.x+4,b.y+b.h-6);c.fill();
      if(b.hp>1){c.strokeStyle=b.col;c.lineWidth=2;c.stroke()}}
    for(const tr of trail){c.globalAlpha=tr.life/.25*.5;c.fillStyle=SH.trailCol(sk,t,0);c.beginPath();c.arc(tr.x,tr.y,ball.r*tr.life/.25,0,7);c.fill()}c.globalAlpha=1;
    const pg=c.createLinearGradient(0,pad.y-pad.h/2,0,pad.y+pad.h/2);pg.addColorStop(0,'#ffb070');pg.addColorStop(1,'#ff6a1f');c.fillStyle=pg;c.save();c.shadowColor='#ff7a2f';c.shadowBlur=16;
    c.beginPath();c.roundRect?c.roundRect(pad.x-pad.w/2,pad.y-pad.h/2,pad.w,pad.h,7):c.rect(pad.x-pad.w/2,pad.y-pad.h/2,pad.w,pad.h);c.fill();c.restore();
    SH.hero(c,ball.x,ball.y,ball.r,sk,{t,look:[Math.sign(ball.vx)||1,Math.sign(ball.vy)]});
    for(const p of parts){c.globalAlpha=Math.max(0,p.life/.7);c.fillStyle=p.c;c.fillRect(p.x-p.r/2,p.y-p.r/2,p.r,p.r)}c.globalAlpha=1;
    if(banner>0&&state==='play'){c.globalAlpha=Math.min(1,banner);c.textAlign='center';c.font='400 48px "Lilita One", Nunito, sans-serif';c.fillStyle='#ffd23f';c.fillText('Level '+lvl,W/2,H/2+40);c.textAlign='left';c.globalAlpha=1}
    if(state==='play'&&ball.stuck){c.textAlign='center';c.font='800 17px Nunito, sans-serif';c.fillStyle='rgba(255,255,255,.8)';c.fillText('Tippen zum Losschicken',W/2,H-80);c.textAlign='left'}}
  function pause(){if(state!=='play')return;state='pause';keys={l:0,r:0};s.show('Pause','',[['Weiter',resume]])}
  function resume(){s.hide();state='play';last=performance.now();loop()}
  s.el.addEventListener('pointerdown',e=>{if(state!=='play')return;pad.tx=s.pos(e).x;launch()});
  s.el.addEventListener('pointermove',e=>{if(state==='play')pad.tx=s.pos(e).x});
  SH.pad(box,[['◀','l','links'],['●','go','losschicken'],['▶','r','rechts']],k=>{if(k==='go')launch();else keys[k]=1},k=>{if(k!=='go')keys[k]=0});
  s.onfit=draw;reset();
  return{key(e,down){const k={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'}[e.code];
      if(k){e.preventDefault();keys[k]=down?1:0;return}
      if(!down)return;if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();if(state==='ready')start();else launch()}else if(e.code==='KeyP'||e.code==='Escape')state==='pause'?resume():pause()},
    pause,stop(){gone=true;cancelAnimationFrame(raf);s.ro.disconnect()}};
 }});
