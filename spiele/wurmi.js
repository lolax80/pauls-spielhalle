/* Wurmi: Wurmspiel auf einem Raster */
SH.add({id:'wurmi',name:'Wurmi',color:'#ff5fa2',
 desc:'Lenk den hungrigen Wurm zu den Sternen. Jeder Stern macht ihn länger und schneller. Bloß nicht anstoßen!',
 help:'Lenken: <kbd>Pfeiltasten</kbd> oder <kbd>W A S D</kbd>. Auf dem Tablet wischen oder die Pfeilknöpfe drücken. Goldsterne bringen 3 Punkte. Pause: <kbd>P</kbd>',
 boards:[{id:'wurmi',name:'Wurmi'}],
 art:`<svg viewBox="0 0 320 180"><defs><pattern id="wq" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#2d1a5c"/><rect width="15" height="15" fill="#33206a"/><rect x="15" y="15" width="15" height="15" fill="#33206a"/></pattern></defs><rect width="320" height="180" fill="url(#wq)"/><g fill="#ff5fa2"><circle cx="60" cy="120" r="13" opacity=".55"/><circle cx="80" cy="120" r="13" opacity=".65"/><circle cx="100" cy="120" r="13" opacity=".75"/><circle cx="120" cy="110" r="13" opacity=".85"/><circle cx="136" cy="96" r="13" opacity=".95"/></g><circle cx="156" cy="88" r="16" fill="#ff7ac0"/><circle cx="160" cy="82" r="5" fill="#fff"/><circle cx="168" cy="90" r="5" fill="#fff"/><circle cx="162" cy="82" r="2.4" fill="#2a1250"/><circle cx="170" cy="90" r="2.4" fill="#2a1250"/><path d="M230 52l6 13 14 1-11 9 4 14-13-8-12 8 4-14-11-9 14-1z" fill="#ffd23f"/><path d="M260 120l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffd23f" opacity=".7"/></svg>`,
 mount(box,api){
  let dif=SH.getDiff('wurmi');SH.diffBar(box,'wurmi',d=>{dif=d;reset()});
  const N=16,C=30,s=SH.stage(box,N*C,N*C,{vh:58}),D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
  let worm,dir,q,food,gold,score,state,acc,last,raf,parts=[],eat=0,gone=false;
  function free(){let p;do{p={x:Math.random()*N|0,y:Math.random()*N|0}}while(worm.some(w=>w.x===p.x&&w.y===p.y)||(food&&food.x===p.x&&food.y===p.y));return p}
  function reset(){worm=[{x:6,y:8},{x:5,y:8},{x:4,y:8}];dir='r';q=[];score=0;food=null;food=free();gold=null;parts=[];state='ready';draw();
    s.show('Wurmi',dif==='l'?'Leicht: Am Rand kommst du auf der anderen Seite wieder heraus. Nur nicht in dich selbst beißen!':'Wisch oder drück eine Pfeiltaste. Friss die Sterne, aber stoß nirgends an!',[['Los geht’s!',start]])}
  function start(){s.hide();state='play';last=performance.now();acc=0;loop()}
  function turn(k){if(state==='ready'&&!s.shown())start();else if(state==='ready'){start()}if(state!=='play')return;const prev=q.length?q[q.length-1]:dir,a=D[prev],b=D[k];if(k===prev||(a[0]+b[0]===0&&a[1]+b[1]===0))return;if(q.length<3)q.push(k)}
  const speed=()=>dif==='l'?Math.min(9,4.5+score*.15):dif==='s'?Math.min(15,7.5+score*.3):Math.min(13,6+score*.22);
  function pop(x,y,col){for(let i=0;i<14;i++){const a=Math.random()*6.28,v=40+Math.random()*120;parts.push({x:x*C+C/2,y:y*C+C/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.6,c:col})}}
  function tick(){if(q.length)dir=q.shift();const h=worm[0],v=D[dir],n={x:h.x+v[0],y:h.y+v[1]};if(dif==='l'){n.x=(n.x+N)%N;n.y=(n.y+N)%N}
    const onF=n.x===food.x&&n.y===food.y,onG=gold&&n.x===gold.x&&n.y===gold.y,body=onF||onG?worm:worm.slice(0,-1);
    if(n.x<0||n.y<0||n.x>=N||n.y>=N||body.some(p=>p.x===n.x&&p.y===n.y))return over();
    worm.unshift(n);
    if(onF){score++;eat=1;SH.tone(660,.08,'triangle',.12,990);pop(n.x,n.y,'#ffd23f');food=free();if(!gold&&Math.random()<.18)gold={...free(),t:6}}
    else if(onG){score+=3;eat=1;SH.tone(880,.15,'triangle',.12,1760);pop(n.x,n.y,'#fff');gold=null}
    else worm.pop()}
  function over(){state='over';SH.tone(200,.4,'sawtooth',.12,60);SH.hiss(.2,.2);draw();
    setTimeout(()=>{if(!gone&&state==='over')api.finish({board:SH.bid('wurmi',dif),boardName:'Wurmi · '+SH.dname(dif),score,label:score+(score===1?' Punkt':' Punkte')+' · '+worm.length+' lang',headline:score>=20?'Was für ein Wurm!':'Autsch!',funken:Math.floor(score/2)},reset)},800)}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.1,(now-last)/1000);last=now;acc+=dt;const st=1/speed();
    while(state==='play'&&acc>=st){acc-=st;tick()}
    if(gold){gold.t-=dt;if(gold.t<=0)gold=null}eat=Math.max(0,eat-dt*4);
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);
    draw();if(state==='play'||parts.length)raf=requestAnimationFrame(f)})}
  function draw(){if(!worm)return;const c=s.c,t=performance.now()/1000,sk=SH.skin();s.begin();
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){c.fillStyle=(x+y)%2?'#2d1a5c':'#33206a';c.fillRect(x*C,y*C,C,C)}
    const p=1+Math.sin(t*6)*.08;c.save();c.shadowColor='#ffd23f';c.shadowBlur=12;SH.star(c,food.x*C+C/2,food.y*C+C/2,C*.42*p,'#ffd23f',t*.6);c.restore();
    if(gold){c.globalAlpha=gold.t<2?(Math.sin(t*20)>0?1:.3):1;c.save();c.shadowColor='#fff';c.shadowBlur=16;SH.star(c,gold.x*C+C/2,gold.y*C+C/2,C*.5*p,'#fff6c0',-t);c.restore();c.globalAlpha=1}
    const [a,b,d]=SH.skinCols(sk,t),n=worm.length;
    for(let i=n-1;i>0;i--){const g=worm[i],f=i/(n-1);c.fillStyle=i%2?b:d;c.globalAlpha=1-f*.35;c.beginPath();c.arc(g.x*C+C/2,g.y*C+C/2,C*(.44-f*.08),0,7);c.fill();c.globalAlpha=1;
      c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(g.x*C+C/2-4,g.y*C+C/2-4,C*.1,0,7);c.fill()}
    const h=worm[0],v=D[dir],look=[v[0]||.2,v[1]];c.save();c.translate(h.x*C+C/2,h.y*C+C/2);if(v[0]<0)c.scale(-1,1);
    SH.hero(c,0,0,C*.5*(1+eat*.15),sk,{t,look:[1,v[1]],sad:state==='over'});c.restore();
    for(const q2 of parts){c.globalAlpha=q2.life/.6;c.fillStyle=q2.c;c.beginPath();c.arc(q2.x,q2.y,3,0,7);c.fill()}c.globalAlpha=1;
    c.font='900 22px Nunito, sans-serif';c.fillStyle='rgba(0,0,0,.35)';c.fillText('★ '+score,13,31);c.fillStyle='#fff';c.fillText('★ '+score,12,29);
    if(state==='over'){c.fillStyle='rgba(20,8,48,.35)';c.fillRect(0,0,s.w,s.h)}}
  function pause(){if(state!=='play')return;state='pause';s.show('Pause','',[['Weiter',resume]])}
  function resume(){s.hide();state='play';last=performance.now();loop()}
  SH.swipe(s.el,turn,()=>{if(state==='ready')start()});
  SH.pad(box,[['◀','l','links'],['▲','u','hoch'],['▼','d','runter'],['▶','r','rechts']],turn);
  s.onfit=draw;reset();
  return{key(e,down){if(!down)return;const m={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'}[e.code];
      if(m){e.preventDefault();if(state==='ready'&&s.shown())start();turn(m)}else if(e.code==='KeyP'||e.code==='Escape')state==='pause'?resume():pause()},
    pause,stop(){gone=true;cancelAnimationFrame(raf);s.ro.disconnect()}};
 }});
