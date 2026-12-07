/* Turbostraße: Auto fährt von allein, links und rechts ausweichen, Münzen sammeln */
SH.add({id:'turbo',name:'Turbostraße',color:'#ff6b4a',tag:'Neu',
 desc:'Dein Flitzer rast über die Abendstraße. Wechsle die Spur, weich den Autos aus und schnapp dir die Münzen. Es wird immer schneller!',
 help:'Lenken: <kbd>◀</kbd> <kbd>▶</kbd>, Pfeiltasten oder <kbd>A</kbd> <kbd>D</kbd>. Auf dem Tablet links oder rechts aufs Spielfeld tippen. Bei Leicht hast du drei Herzen. Pause: <kbd>P</kbd>',
 boards:[{id:'turbo',name:'Turbostraße'}],
 art:`<svg viewBox="0 0 320 180"><defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1557"/><stop offset="1" stop-color="#5a1f5e"/></linearGradient></defs><rect width="320" height="180" fill="url(#tb)"/><path d="M110 0h100l40 180H70z" fill="#1b1233"/><path d="M110 0 70 180" stroke="#ff5fa2" stroke-width="4"/><path d="M210 0l40 180" stroke="#3fe0c5" stroke-width="4"/><g stroke="#ffffff" stroke-width="4" stroke-dasharray="14 16" opacity=".6"><path d="M143 0 130 180"/><path d="M177 0l13 180"/></g><g transform="translate(190 52)"><rect width="30" height="46" rx="9" fill="#5aa8ff"/><rect x="5" y="6" width="20" height="12" rx="4" fill="#1b1233" opacity=".6"/><rect x="3" y="40" width="7" height="4" rx="2" fill="#ff3b3b"/><rect x="20" y="40" width="7" height="4" rx="2" fill="#ff3b3b"/></g><circle cx="152" cy="70" r="8" fill="#ffd23f"/><circle cx="148" cy="100" r="8" fill="#ffd23f" opacity=".8"/><g transform="translate(130 112)"><rect width="38" height="58" rx="12" fill="#ff7a2f"/><rect x="6" y="10" width="26" height="14" rx="5" fill="#ffe0c0" opacity=".8"/><circle cx="19" cy="34" r="9" fill="#ff9548"/><circle cx="22" cy="31" r="2.5" fill="#fff"/><rect x="4" y="0" width="8" height="5" rx="2" fill="#fff6c0"/><rect x="26" y="0" width="8" height="5" rx="2" fill="#fff6c0"/></g><g fill="#3fe0c5"><rect x="30" y="30" width="6" height="22" rx="3"/><rect x="284" y="90" width="6" height="22" rx="3"/></g></svg>`,
 mount(box,api){
  let dif=SH.getDiff('turbo');SH.diffBar(box,'turbo',d=>{dif=d;reset()});
  const W=420,H=640,s=SH.stage(box,W,H,{vh:60}),CW=46,CH=78,PY=H-120;
  const TCOL=['#5aa8ff','#7be36a','#b07cff','#ffd23f','#3fe0c5','#ff7ac0','#e8e4ff'];
  let lanes,RX,RW,player,cars,coins,speed,dist,coinN,lives,inv,nextRow,state,last,raf,parts=[],scroll=0,shake=0,gone=false;
  const laneX=i=>RX+RW/lanes*(i+.5);
  function reset(){lanes=dif==='s'?4:3;RW=dif==='s'?320:300;RX=(W-RW)/2;player={lane:1,x:laneX(1),tilt:0};cars=[];coins=[];speed={l:250,m:320,s:380}[dif];dist=0;coinN=0;lives=dif==='l'?3:1;inv=0;nextRow=300;safe=1;prevFree=[1];parts=[];state='ready';draw();
    s.show('Turbostraße','Tippe links oder rechts aufs Spielfeld, um die Spur zu wechseln. Weich den Autos aus und sammle Münzen!',[['Los geht’s!',start]])}
  function start(){s.hide();state='play';last=performance.now();loop()}
  function steer(d){if(state==='ready'){start();return}if(state!=='play')return;const nl=Math.max(0,Math.min(lanes-1,player.lane+d));if(nl!==player.lane){player.lane=nl;player.tilt=d*.18;SH.tone(360+nl*60,.05,'triangle',.05)}}
  /*SPAWN*/
  let safe=1,prevFree=null;
  function spawn(){const n=1+(Math.random()<Math.min(.7,.25+dist/40000)?1:0)+(lanes===4&&Math.random()<.3?1:0),cnt=Math.min(n,lanes-1),all=[...Array(lanes).keys()];
    let taken=[];
    for(let tries=0;tries<40;tries++){const t=all.slice().sort(()=>Math.random()-.5).slice(0,tries<30?cnt:1),fr=all.filter(l=>!t.includes(l));
      /* fair: von jeder freien Spur der letzten Reihe muss man eine freie Spur dieser Reihe (höchstens 1 daneben) erreichen */
      if(!prevFree||prevFree.every(a=>fr.some(b=>Math.abs(a-b)<=1))){taken=t;break}}
    const fl=all.filter(l=>!taken.includes(l));prevFree=fl;safe=fl[0];
    for(const l of taken)cars.push({lane:l,y:-CH,v:.5,c:TCOL[Math.random()*TCOL.length|0]});
    if(Math.random()<.75){const l=fl[Math.random()*fl.length|0];for(let k=0;k<3;k++)coins.push({lane:l,y:-CH-k*46})}}
  function rowGap(){return Math.max(dif==='l'?300:240,speed*(dif==='s'?.62:.72),420-dist/100)}
  /*ENDSPAWN*/
  function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=80+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.7,c:col})}}
  function update(dt){
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);shake=Math.max(0,shake-dt);
    if(state!=='play')return;
    speed=Math.min(dif==='s'?760:680,speed+dt*({l:6,m:9,s:12}[dif]));dist+=speed*dt;scroll=(scroll+speed*dt)%80;inv=Math.max(0,inv-dt);
    player.x+=(laneX(player.lane)-player.x)*Math.min(1,dt*14);player.tilt*=Math.pow(.02,dt);
    nextRow-=speed*dt;if(nextRow<=0){spawn();nextRow=rowGap()}
    for(const c of cars)c.y+=speed*(1-c.v)*dt;for(const o of coins)o.y+=speed*dt;
    cars=cars.filter(c=>c.y<H+CH);coins=coins.filter(o=>o.y<H+40&&!o.got);
    const px=player.x;
    for(const o of coins){if(Math.abs(laneX(o.lane)-px)<CW*.7&&Math.abs(o.y-(PY+CH/2))<CH*.6){o.got=1;coinN++;SH.tone(990,.06,'square',.05,1480);burst(laneX(o.lane),o.y,'#ffd23f',6)}}
    if(!inv)for(const c of cars){if(Math.abs(laneX(c.lane)-px)<CW-8&&Math.abs(c.y-PY)<CH-10){lives--;shake=.4;SH.tone(160,.4,'sawtooth',.12,50);SH.hiss(.3,.3);burst(px,PY+CH/2,'#ff9548',24);
      if(lives<=0)return over();inv=1.6;c.y=H+CH*2;break}}}
  function score(){return Math.floor(dist/10)+coinN*25}
  function over(){state='over';draw();const sc=score();
    setTimeout(()=>{if(!gone&&state==='over')api.finish({board:SH.bid('turbo',dif),boardName:'Turbostraße · '+SH.dname(dif),score:sc,label:sc+' Punkte · '+coinN+' Münzen',headline:sc>1500?'Was für eine Fahrt!':'Bumm!',funken:Math.floor(coinN/2+dist/4000)},reset)},900)}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();if(state==='play'||parts.length)raf=requestAnimationFrame(f)})}
  function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
  function car(c,x,y,col,isP,t){c.save();c.translate(x,y);
    c.fillStyle='rgba(0,0,0,.35)';rr(c,-CW/2+3,6,CW,CH,12);c.fill();
    c.fillStyle='#16102a';for(const sx of[-1,1])for(const sy of[14,CH-22]){rr(c,sx*(CW/2)-(sx>0?2:6),sy,8,16,3);c.fill()}
    c.fillStyle=col;rr(c,-CW/2,0,CW,CH,13);c.fill();
    c.fillStyle='rgba(255,255,255,.25)';rr(c,-CW/2+4,3,CW-8,8,4);c.fill();
    if(isP){c.fillStyle='rgba(20,10,40,.55)';rr(c,-CW/2+6,12,CW-12,18,6);c.fill();c.fillStyle='#fff6c0';rr(c,-CW/2+3,-2,10,6,3);c.fill();rr(c,CW/2-13,-2,10,6,3);c.fill();
      c.fillStyle='rgba(255,246,192,.12)';c.beginPath();c.moveTo(-CW/2,0);c.lineTo(-CW,-90);c.lineTo(CW,-90);c.lineTo(CW/2,0);c.fill()}
    else{c.fillStyle='rgba(20,10,40,.5)';rr(c,-CW/2+6,CH-34,CW-12,16,6);c.fill();c.fillStyle='#ff3b3b';rr(c,-CW/2+3,CH-6,11,5,2);c.fill();rr(c,CW/2-14,CH-6,11,5,2);c.fill()}
    c.restore()}
  function draw(){if(!lanes)return;const c=s.c,t=performance.now()/1000,sk=SH.skin();s.begin();if(shake)c.translate((Math.random()-.5)*10,0);
    const bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a1557');bg.addColorStop(1,'#5a1f5e');c.fillStyle=bg;c.fillRect(-10,0,W+20,H);
    for(let y=-80+scroll;y<H;y+=80){c.fillStyle='#3fe0c5';rr(c,RX-34,y,6,26,3);c.fill();c.fillStyle='#ff5fa2';rr(c,RX+RW+28,y+40,6,26,3);c.fill()}
    c.fillStyle='#1b1233';c.fillRect(RX,0,RW,H);
    c.fillStyle='#ff5fa2';c.fillRect(RX-4,0,4,H);c.fillStyle='#3fe0c5';c.fillRect(RX+RW,0,4,H);
    c.fillStyle='rgba(255,255,255,.55)';for(let i=1;i<lanes;i++){const x=RX+RW/lanes*i;for(let y=-80+scroll;y<H;y+=80)c.fillRect(x-2,y,4,40)}
    for(const o of coins){if(o.got)continue;const sx=Math.abs(Math.cos(t*5+o.y*.02));c.save();c.translate(laneX(o.lane),o.y);c.scale(.3+.7*sx,1);c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,11,0,7);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.arc(-3,-3,4,0,7);c.fill();c.strokeStyle='#c08a10';c.lineWidth=2;c.beginPath();c.arc(0,0,11,0,7);c.stroke();c.restore()}
    for(const k of cars)car(c,laneX(k.lane),k.y,k.c,false,t);
    if(state!=='over'&&!(inv&&Math.sin(t*30)>0)){const cols=SH.skinCols(sk,t);c.save();c.translate(player.x,PY);c.rotate(player.tilt);car(c,0,0,cols[1],true,t);SH.hero(c,0,CH*.58,11,sk,{t,look:[0,-1]});c.restore()}
    for(const p of parts){c.globalAlpha=Math.max(0,p.life/.7);c.fillStyle=p.c;c.fillRect(p.x-3,p.y-3,6,6)}c.globalAlpha=1;
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,44);c.font='900 20px Nunito, sans-serif';c.fillStyle='#fff';c.fillText(score()+' Punkte',14,29);
    c.fillStyle='#ffd23f';c.textAlign='center';c.fillText('● '+coinN,W/2,29);c.textAlign='right';c.fillStyle='#ff5f7e';c.fillText('♥'.repeat(Math.max(0,lives)),W-14,29);c.textAlign='left';
    c.fillStyle='rgba(255,255,255,.6)';c.font='800 13px Nunito, sans-serif';c.fillText(Math.round(speed/4)+' km/h',14,62)}
  function pause(){if(state!=='play')return;state='pause';s.show('Pause','',[['Weiter',resume]])}
  function resume(){s.hide();state='play';last=performance.now();loop()}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;e.preventDefault();const p=s.pos(e);steer(p.x<W/2?-1:1)},{passive:false});s.el.style.touchAction='none';
  SH.pad(box,[['◀','l','links'],['▶','r','rechts']],k=>steer(k==='l'?-1:1));
  s.onfit=draw;reset();
  return{key(e,down){if(!down)return;const k={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[e.code];if(k){e.preventDefault();if(!e.repeat)steer(k)}else if(e.code==='Space'&&state==='ready'){e.preventDefault();start()}else if(e.code==='KeyP'||e.code==='Escape')state==='pause'?resume():pause()},
    pause,stop(){gone=true;cancelAnimationFrame(raf);s.ro.disconnect()}};
 }});
