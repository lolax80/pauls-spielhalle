/* Klötzchenregen: fallende Kristallklötze, volle Reihen verschwinden */
SH.add({id:'kloetzchen',name:'Klötzchenregen',color:'#3fe0c5',
 desc:'Kristall-Klötze regnen vom Himmel. Dreh und schieb sie so, dass volle Reihen verschwinden.',
 help:'Schieben: <kbd>◀</kbd> <kbd>▶</kbd> oder Pfeiltasten. Drehen: <kbd>⟳</kbd>, <kbd>↑</kbd> oder aufs Spielfeld tippen. Schneller: <kbd>▼</kbd>. Ganz runter: <kbd>⤓</kbd> oder <kbd>Leertaste</kbd>. Auf dem Tablet geht auch Wischen. Pause: <kbd>P</kbd>',
 boards:[{id:'kloetzchen',name:'Klötzchenregen'}],
 art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1d1242"/><g stroke="#0e0828" stroke-width="2"><g fill="#3fe0c5"><rect x="100" y="150" width="20" height="20" rx="3"/><rect x="120" y="150" width="20" height="20" rx="3"/><rect x="140" y="150" width="20" height="20" rx="3"/><rect x="160" y="150" width="20" height="20" rx="3"/></g><g fill="#ff5f7e"><rect x="180" y="150" width="20" height="20" rx="3"/><rect x="200" y="150" width="20" height="20" rx="3"/><rect x="200" y="130" width="20" height="20" rx="3"/><rect x="220" y="130" width="20" height="20" rx="3"/></g><g fill="#ffd23f"><rect x="100" y="130" width="20" height="20" rx="3"/><rect x="120" y="130" width="20" height="20" rx="3"/><rect x="100" y="110" width="20" height="20" rx="3"/><rect x="120" y="110" width="20" height="20" rx="3"/></g><g fill="#b07cff"><rect x="150" y="40" width="20" height="20" rx="3"/><rect x="130" y="60" width="20" height="20" rx="3"/><rect x="150" y="60" width="20" height="20" rx="3"/><rect x="170" y="60" width="20" height="20" rx="3"/></g><g fill="#5aa8ff"><rect x="160" y="130" width="20" height="20" rx="3"/><rect x="140" y="130" width="20" height="20" rx="3"/><rect x="160" y="110" width="20" height="20" rx="3"/><rect x="160" y="90" width="20" height="20" rx="3"/></g></g><rect x="98" y="0" width="2" height="180" fill="#3fe0c5" opacity=".4"/><rect x="240" y="0" width="2" height="180" fill="#3fe0c5" opacity=".4"/><g fill="#fff" opacity=".7"><circle cx="40" cy="40" r="2"/><circle cx="280" cy="30" r="2"/><circle cx="60" cy="120" r="1.5"/><circle cx="290" cy="110" r="1.5"/></g></svg>`,
 mount(box,api){
  let dif=SH.getDiff('kloetzchen');SH.diffBar(box,'kloetzchen',d=>{dif=d;state='gone2';reset()});
  const COLS=10,ROWS=20,C=28,SW=140,s=SH.stage(box,COLS*C+SW,ROWS*C,{vh:60});
  const SHP=[[[1,1,1,1]],[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]]];
  const COL=['#3fe0c5','#ffd23f','#b07cff','#7be36a','#ff5f7e','#5aa8ff','#ff9548'];
  const rot=m=>m[0].map((_,i)=>m.map(r=>r[i]).reverse());
  let grid,cur,next,bag,score,lines,lvl,state,acc,last,raf,soft=false,flash=[],shake=0,gone=false;
  function pick(){if(!bag.length){bag=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=Math.random()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}}return bag.pop()}
  const piece=t=>({t,m:SHP[t],x:(COLS-SHP[t][0].length)>>1,y:t===0?0:-1});
  function fits(m,x,y){for(let r=0;r<m.length;r++)for(let c=0;c<m[r].length;c++)if(m[r][c]){const X=x+c,Y=y+r;if(X<0||X>=COLS||Y>=ROWS)return false;if(Y>=0&&grid[Y][X]>=0)return false}return true}
  function reset(){grid=Array.from({length:ROWS},()=>Array(COLS).fill(-1));bag=[];score=0;lines=0;lvl=1;soft=false;flash=[];cur=piece(pick());next=pick();state='ready';draw();
    s.show('Klötzchenregen','Mach volle Reihen, dann verschwinden sie. Je mehr Reihen auf einmal, desto mehr Punkte!',[['Los geht’s!',start]])}
  function start(){s.hide();state='play';last=performance.now();acc=0;loop()}
  function spawn(){cur=piece(next);next=pick();if(!fits(cur.m,cur.x,cur.y))over()}
  function move(dx){if(state!=='play')return;if(fits(cur.m,cur.x+dx,cur.y)){cur.x+=dx;SH.tone(300,.03,'square',.025)}}
  function turn(){if(state!=='play')return;const m=rot(cur.m);for(const k of[0,-1,1,-2,2])if(fits(m,cur.x+k,cur.y)){cur.m=m;cur.x+=k;SH.tone(620,.05,'triangle',.05);return}}
  function down(){if(state!=='play')return;if(fits(cur.m,cur.x,cur.y+1)){cur.y++;if(soft)score+=1;return}lock()}
  function drop(){if(state!=='play')return;let n=0;while(fits(cur.m,cur.x,cur.y+1)){cur.y++;n++}score+=n*2;shake=.15;lock()}
  function lock(){for(let r=0;r<cur.m.length;r++)for(let c=0;c<cur.m[r].length;c++)if(cur.m[r][c]){const Y=cur.y+r;if(Y<0){over();return}grid[Y][cur.x+c]=cur.t}
    const full=[];for(let r=0;r<ROWS;r++)if(grid[r].every(v=>v>=0))full.push(r);
    if(full.length){flash=full.map(r=>({r,t:.3}));for(const r of full){grid.splice(r,1);grid.unshift(Array(COLS).fill(-1))}
      score+=[0,100,300,500,800][full.length]*lvl;lines+=full.length;const nl=1+Math.floor(lines/10);if(nl>lvl){lvl=nl;SH.jingle()}
      [0,4,7,12].slice(0,full.length+1).forEach((k,i)=>SH.tone(523*2**(k/12),.14,'triangle',.1,0,i*.06))}
    else SH.tone(150,.07,'sine',.15);
    acc=0;spawn()}
  const gap=()=>dif==='l'?Math.max(.12,1.05-(lvl-1)*.05):dif==='s'?Math.max(.05,.45-(lvl-1)*.05):Math.max(.06,.8-(lvl-1)*.07);
  function over(){state='over';SH.tone(260,.6,'sawtooth',.1,60);draw();
    setTimeout(()=>{if(!gone&&state==='over')api.finish({board:SH.bid('kloetzchen',dif),boardName:'Klötzchenregen · '+SH.dname(dif),score,label:score+' Punkte · '+lines+' Reihen',headline:'Bis oben voll!',funken:Math.round(lines*{l:1.5,m:2,s:3}[dif])},reset)},900)}
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.1,(now-last)/1000);last=now;
    if(state==='play'){acc+=dt;const g=soft?Math.min(.04,gap()):gap();while(state==='play'&&acc>=g){acc-=g;down()}}
    for(const x of flash)x.t-=dt;flash=flash.filter(x=>x.t>0);shake=Math.max(0,shake-dt);
    draw();if(state==='play'||flash.length)raf=requestAnimationFrame(f)})}
  function cell(c,x,y,col,a=1){c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x+1,y+1,C-2,C-2,5):c.rect(x+1,y+1,C-2,C-2);c.fill();
    c.fillStyle='rgba(255,255,255,.38)';c.beginPath();c.moveTo(x+4,y+4);c.lineTo(x+C-5,y+4);c.lineTo(x+4,y+C-6);c.fill();
    c.strokeStyle='rgba(10,4,30,.55)';c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(x+1.5,y+1.5,C-3,C-3,5):c.rect(x+1.5,y+1.5,C-3,C-3);c.stroke();c.globalAlpha=1}
  function draw(){if(!grid)return;const c=s.c,W=COLS*C;s.begin();const sx=shake?(Math.random()-.5)*6:0;c.translate(sx,0);
    const bg=c.createLinearGradient(0,0,0,s.h);bg.addColorStop(0,'#1a0f3c');bg.addColorStop(1,'#2c1660');c.fillStyle=bg;c.fillRect(-10,0,W+20,s.h);
    c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let x=1;x<COLS;x++){c.beginPath();c.moveTo(x*C,0);c.lineTo(x*C,s.h);c.stroke()}for(let y=1;y<ROWS;y++){c.beginPath();c.moveTo(0,y*C);c.lineTo(W,y*C);c.stroke()}
    for(let r=0;r<ROWS;r++)for(let k=0;k<COLS;k++)if(grid[r][k]>=0)cell(c,k*C,r*C,COL[grid[r][k]]);
    for(const f of flash){c.fillStyle=`rgba(255,255,255,${f.t/.3*.8})`;c.fillRect(0,f.r*C,W,C)}
    if(cur&&state!=='over'){let gy=cur.y;while(fits(cur.m,cur.x,gy+1))gy++;
      for(let r=0;r<cur.m.length;r++)for(let k=0;k<cur.m[r].length;k++)if(cur.m[r][k]){if(gy+r>=0){c.strokeStyle=COL[cur.t];c.globalAlpha=.45;c.lineWidth=2;c.strokeRect((cur.x+k)*C+3,(gy+r)*C+3,C-6,C-6);c.globalAlpha=1}
        if(cur.y+r>=0)cell(c,(cur.x+k)*C,(cur.y+r)*C,COL[cur.t])}}
    c.setTransform(s.k,0,0,s.k,0,0);c.fillStyle='#140b2e';c.fillRect(W,0,SW,s.h);c.fillStyle='#3fe0c5';c.fillRect(W,0,3,s.h);
    c.fillStyle='#b9a8e6';c.font='800 15px Nunito, sans-serif';const L=W+18;
    c.fillText('Nächster',L,32);const m=SHP[next],o=L+(100-m[0].length*22)/2;
    for(let r=0;r<m.length;r++)for(let k=0;k<m[r].length;k++)if(m[r][k]){c.save();c.translate(o+k*22,48+r*22);c.scale(22/C,22/C);cell(c,0,0,COL[next]);c.restore()}
    const stat=(lab,val,y)=>{c.fillStyle='#b9a8e6';c.font='800 15px Nunito, sans-serif';c.fillText(lab,L,y);c.fillStyle='#fff';c.font='400 30px "Lilita One", Nunito, sans-serif';c.fillText(val,L,y+32)};
    stat('Punkte',score,150);stat('Reihen',lines,230);stat('Level',lvl,310);
    if(state==='over'){c.fillStyle='rgba(20,8,48,.45)';c.fillRect(0,0,W,s.h)}}
  function pause(){if(state!=='play')return;state='pause';soft=false;s.show('Pause','',[['Weiter',resume]])}
  function resume(){s.hide();state='play';last=performance.now();loop()}
  function act(k){if(state==='ready'){start();return}({l:()=>move(-1),r:()=>move(1),t:turn,d:()=>{soft=true;down()},x:drop})[k]?.();draw()}
  SH.swipe(s.el,d=>{if(d==='l')act('l');else if(d==='r')act('r');else if(d==='d')act('x');else act('t')},()=>act('t'));
  SH.pad(box,[['◀','l','links'],['⟳','t','drehen'],['▶','r','rechts'],['▼','d','schneller'],['⤓','x','ganz runter']],act,k=>{if(k==='d')soft=false},'lrd');
  s.onfit=draw;reset();
  return{key(e,down){const k={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'t',KeyW:'t',KeyX:'t',ArrowDown:'d',KeyS:'d',Space:'x'}[e.code];
      if(!down){if(k==='d')soft=false;return}
      if(k){e.preventDefault();if(k==='x'&&e.repeat)return;act(k)}else if(e.code==='KeyP'||e.code==='Escape')state==='pause'?resume():pause()},
    pause,stop(){gone=true;cancelAnimationFrame(raf);s.ro.disconnect()}};
 }});
