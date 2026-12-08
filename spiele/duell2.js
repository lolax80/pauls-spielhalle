/* Weitere Spiele zu zweit: Funken-Vier, Blitz-Duell, Tipp-Rennen. Beenden, Revanche und Verbindungsabbruch regelt SH.duo. */
{
const ART=(bg,inner)=>'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="'+bg+'"/>'+inner+'</svg>';
const FONT='"Lilita One",Nunito,sans-serif';
function txt(c,s,x,y,sz,col,al){c.font='400 '+sz+'px '+FONT;c.textAlign=al||'center';c.fillStyle=col||'#fff';c.fillText(s,x,y)}
const HELP0='Zuerst die beiden Geräte koppeln („Mit Freund spielen“ ohne PIN oder die Eltern-Kopplung). Dann tippt einer auf „Spiel starten“, der andere nimmt die Einladung an. Jeder kann das Spiel jederzeit mit „Spiel beenden“ verlassen; der andere bekommt dann eine Nachricht. Nach jeder Runde gibt es eine Revanche. ';
function mk(def,build){SH.add(Object.assign({cat:'zweit',tag:'Zu zweit',boards:[{id:def.id,name:def.name}]},def,{help:HELP0+def.help,
 mount(box,api){const W=360,H=def.h||460,s=SH.stage(box,W,H,{vh:66}),c=s.c;let gone=false,raf=0,drawFn=()=>{},updFn=null,tally=[0,0];
  const g={W,H,s,c,api,tally,txt:(...a)=>txt(c,...a),draw(f){drawFn=f},upd(f){updFn=f},
   tie(label){g.S.finished();setTimeout(()=>{if(gone||g.S.mode!=='over')return;api.finish({board:null,boardName:def.name,score:0,label:label||'Unentschieden',headline:'Unentschieden!',againLabel:'Revanche',funken:5},g.S.rematch)},700)},
   end(win,label,extra){tally[win?0:1]++;g.S.finished();const w=win;if(w)SH.jingle();else SH.tone(200,.3,'triangle',.1);setTimeout(()=>{if(gone||g.S.mode!=='over')return;api.finish({board:def.id,boardName:def.name,score:tally[0]*100+(win?10:0),label:label+' · Siege '+tally[0]+' : '+tally[1],headline:w?'Du hast gewonnen! 🏆':'Diesmal verloren!',againLabel:'Revanche',funken:w?10:4},g.S.rematch)},extra||400)}};
  g.S=SH.duo.mount(def.id,s,api,{onStart:(h,d,re)=>g.h.onStart(h,d,re),onMsg:d=>g.h.onMsg(d),onLeave:()=>g.h.onLeave&&g.h.onLeave()});
  g.h=build(g);g.S.bar(box);
  const f=now=>{if(gone)return;const dt=Math.min(.05,(now-(g.last||now))/1000);g.last=now;updFn&&updFn(dt);s.begin();drawFn(now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
  s.onfit=()=>{s.begin();drawFn(performance.now()/1000)};
  g.S.mount();
  return{key(e,d){g.key&&g.key(e,d)},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);g.S.stop();g.h.onLeave&&g.h.onLeave();s.ro&&s.ro.disconnect()}}}}))}

SH.duo.mk=mk;SH.duo.ART=ART;SH.duo.txt=txt;
/* ---------- Funken-Vier ---------- */
mk({id:'vier',name:'Funken-Vier',color:'#ff4d6d',h:430,
 desc:'Vier gewinnt zu zweit: Wer zuerst vier Funken in einer Reihe hat, gewinnt.',
 help:'Tippe auf eine Spalte, um deinen Funken fallen zu lassen. Vier in einer Reihe (waagerecht, senkrecht oder schräg) gewinnt. Der Gastgeber fängt an, bei der Revanche wechselt es.',
 art:ART('#16225a','<rect x="60" y="30" width="200" height="130" rx="12" fill="#2b46c9"/>'+[0,1,2,3,4].map(i=>[0,1,2].map(j=>'<circle cx="'+(90+i*35)+'" cy="'+(58+j*38)+'" r="13" fill="'+((i+j)%3==0?'#ff4d6d':(i+j)%3==1?'#ffd23f':'#16225a')+'"/>').join('')).join(''))},
 g=>{const COLS=7,ROWS=6,CS=48,X0=(g.W-COLS*CS)/2,Y0=86;let b,turn,mine,over,hover=-1,win=null,anim=null;
  const cols=['#ff4d6d','#ffd23f'];
  const reset=(host,re)=>{b=Array.from({length:ROWS},()=>Array(COLS).fill(-1));const first=re?(g.starter=1-g.starter):(g.starter=0);mine=host?0:1;turn=first;over=false;win=null;anim=null};
  function drop(col,p){if(over||b[0][col]!==-1)return false;let r=ROWS-1;while(b[r][col]!==-1)r--;b[r][col]=p;anim={r,col,p,t:0};SH.tone(p?420:520,.07,'square',.05);
    const w=check(r,col,p);if(w){over=true;win=w;g.end(p===mine,p===mine?'Vier in einer Reihe':'Gegner hat vier',700)}
    else if(b[0].every(x=>x!==-1)){over=true;g.S.finished();setTimeout(()=>{g.api.finish({board:null,boardName:'Funken-Vier',score:0,label:'Unentschieden',headline:'Unentschieden!',againLabel:'Revanche',funken:5},g.S.rematch)},500)}
    else turn=1-p;return true}
  function check(r,c,p){for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const cells=[[r,c]];for(const sg of[1,-1]){let i=r+dr*sg,j=c+dc*sg;while(i>=0&&i<ROWS&&j>=0&&j<COLS&&b[i][j]===p){cells.push([i,j]);i+=dr*sg;j+=dc*sg}}if(cells.length>=4)return cells}return null}
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||g.S.mode!=='play'||over||turn!==mine)return;const p=g.s.pos(e),col=Math.floor((p.x-X0)/CS);if(col<0||col>=COLS)return;if(drop(col,mine))g.S.send('d',{c:col})});
  g.s.el.addEventListener('pointermove',e=>{const p=g.s.pos(e);hover=Math.floor((p.x-X0)/CS)});
  g.upd(dt=>{if(anim){anim.t+=dt*5;if(anim.t>=1)anim=null}});
  g.draw(t=>{const c=g.c;c.fillStyle='#16225a';c.fillRect(0,0,g.W,g.H);
    const ok=g.S.mode==='play'&&!over;const my=turn===mine;
    g.txt(!g.S.mode||g.S.mode!=='play'&&!over&&!win?'Funken-Vier':over?(win?(b[win[0][0]][win[0][1]]===mine?'Gewonnen!':'Verloren'):'Unentschieden'):my?'Du bist dran':'Gegner ist dran',g.W/2,40,28,my&&ok?cols[mine]:'#fff');
    g.txt('Du: ',g.W/2-24,68,16,'rgba(255,255,255,.7)','right');c.fillStyle=cols[mine];c.beginPath();c.arc(g.W/2-10,63,8,0,7);c.fill();g.txt('Siege '+g.tally[0]+' : '+g.tally[1],g.W/2+22,68,16,'rgba(255,255,255,.7)','left');
    if(ok&&my&&hover>=0&&hover<COLS&&b[0][hover]===-1){c.fillStyle=cols[mine];c.globalAlpha=.4;c.beginPath();c.arc(X0+hover*CS+CS/2,Y0-14,CS/2-8,0,7);c.fill();c.globalAlpha=1}
    c.fillStyle='#2b46c9';c.beginPath();c.roundRect?c.roundRect(X0-6,Y0-6,COLS*CS+12,ROWS*CS+12,14):c.rect(X0-6,Y0-6,COLS*CS+12,ROWS*CS+12);c.fill();
    for(let r=0;r<ROWS;r++)for(let q=0;q<COLS;q++){const v=b?b[r][q]:-1;let y=Y0+r*CS+CS/2;if(anim&&anim.r===r&&anim.col===q){y=Y0-14+(y-(Y0-14))*(1-Math.pow(1-anim.t,2))}
      c.fillStyle=v<0?'#16225a':cols[v];c.beginPath();c.arc(X0+q*CS+CS/2,y,CS/2-5,0,7);c.fill();
      if(win&&win.some(w=>w[0]===r&&w[1]===q)){c.strokeStyle='#fff';c.lineWidth=4;c.stroke()}}
    g.txt('Tippe auf eine Spalte',g.W/2,g.H-18,14,'rgba(255,255,255,.45)')});
  g.starter=0;reset(true,false);
  return{onStart(h,d,re){reset(h,re)},onMsg(o){if(o.k==='d'&&!over&&turn!==mine)drop(o.c,1-mine)},onLeave(){over=true}}});

/* ---------- Blitz-Duell ---------- */
mk({id:'blitz',name:'Blitz-Duell',color:'#ffd23f',h:420,
 desc:'Wer ist schneller? Tippe, sobald der Bildschirm grün wird. Wer zu früh tippt, verliert den Punkt. Wer zuerst 3 Punkte hat, gewinnt.',
 help:'Warte, bis der Bildschirm grün wird und „JETZT!“ erscheint, dann tippe so schnell du kannst. Zu früh getippt gibt einen Punkt für den anderen. Wer zuerst 3 Punkte hat, gewinnt.',
 art:ART('#103b2c','<circle cx="160" cy="90" r="56" fill="#2fd27a"/><path d="M168 52l-30 46h22l-8 32 34-50h-22z" fill="#fff"/>')},
 g=>{const WIN=3;let host,rd=0,ph='idle',goT=0,sc=[0,0],msg='',sub='',my=null,peer=null,tmr=[],done=false;
  const clear=()=>{tmr.forEach(clearTimeout);tmr=[]};
  function arm(n){rd=n;ph='wait';my=peer=null;msg='Warte …';sub='Noch nicht tippen!';if(host){tmr.push(setTimeout(()=>{if(g.S.mode!=='play'||rd!==n)return;g.S.send('go',{n});go(n)},1500+Math.random()*2800))}}
  function go(n){if(rd!==n||ph!=='wait')return;ph='go';goT=performance.now();msg='JETZT!';sub='Tippe!';SH.tone(880,.12,'square',.07);tmr.push(setTimeout(()=>{if(ph==='go'&&my==null)report(3000)},3000))}
  function report(ms){my=ms;g.S.send('t',{n:rd,ms});if(ph==='go')sub=ms>=3000?'Zu langsam':ms+' ms';if(host)resolve()}
  function resolve(){if(!host||ph==='res')return;let w=null;
    if(my===-1)w='g';else if(peer===-1)w='h';else if(my!=null&&peer!=null){w=my<peer?'h':peer<my?'g':'-'}else return;
    const hm=my,gm=peer;sc[w==='h'?0:w==='g'?1:0]+=w==='-'?0:1;
    const o={n:rd,w,a:sc[0],b:sc[1],hm,gm};g.S.send('r',o);showRes(o)}
  function showRes(o){ph='res';sc=[o.a,o.b];const iw=o.w==='-'?null:(o.w==='h')===host;const myms=host?o.hm:o.gm,opms=host?o.gm:o.hm;
    msg=iw==null?'Gleichstand!':iw?'Punkt für dich!':'Punkt für den Gegner';sub=(myms===-1?'Zu früh getippt!':opms===-1?'Der Gegner war zu früh':'Du '+myms+' ms · Gegner '+opms+' ms');
    SH.tone(iw?700:iw===false?220:400,.15,'triangle',.07);
    const mine=host?sc[0]:sc[1],theirs=host?sc[1]:sc[0];
    if(mine>=WIN||theirs>=WIN){done=true;g.end(mine>=WIN,mine+' : '+theirs,1400)}
    else if(host)tmr.push(setTimeout(()=>{if(g.S.mode==='play'){g.S.send('a',{n:rd+1});arm(rd+1)}},2200))}
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||g.S.mode!=='play'||done)return;
    if(ph==='wait'&&my==null){my=-1;sub='Zu früh!';g.S.send('t',{n:rd,ms:-1});if(host)resolve()}
    else if(ph==='go'&&my==null){report(Math.round(performance.now()-goT))}});
  g.key=(e,d)=>{if(d&&(e.code==='Space'||e.code==='Enter')){e.preventDefault&&e.preventDefault();g.s.el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}};
  g.draw(t=>{const c=g.c;c.fillStyle=ph==='go'?'#1fae5f':ph==='wait'?'#b02a3a':ph==='res'?'#2b3a6b':'#2b3a6b';c.fillRect(0,0,g.W,g.H);
    g.txt('Du '+(host?sc[0]:sc[1])+'  :  '+(host?sc[1]:sc[0])+' Gegner',g.W/2,48,24,'rgba(255,255,255,.85)');
    g.txt(msg||'Blitz-Duell',g.W/2,g.H/2,ph==='go'?64:44,'#fff');g.txt(sub,g.W/2,g.H/2+44,20,'rgba(255,255,255,.85)');
    g.txt('Erster mit 3 Punkten gewinnt',g.W/2,g.H-22,14,'rgba(255,255,255,.5)')});
  return{onStart(h,d,re){clear();host=h;done=false;sc=[0,0];my=peer=null;ph='wait';msg='Bereit?';sub='Gleich geht es los';rd=0;if(host)tmr.push(setTimeout(()=>{if(g.S.mode==='play'){g.S.send('a',{n:1});arm(1)}},1200))},
   onMsg(o){if(o.k==='a')arm(o.n);else if(o.k==='go')go(o.n);else if(o.k==='t'&&o.n===rd){peer=o.ms;resolve()}else if(o.k==='r'&&!host)showRes(o)},
   onLeave(){clear();done=true;ph='idle'}}});

/* ---------- Tipp-Rennen ---------- */
mk({id:'tipp',name:'Tipp-Rennen',color:'#2fd27a',h:440,
 desc:'Wer zuerst 40 Mal getippt hat, gewinnt das Rennen. Tippe so schnell du kannst!',
 help:'Nach dem Countdown tippst du so schnell wie möglich auf das Spielfeld (oder drückst die Leertaste). Wer zuerst 40 Tipps schafft, gewinnt.',
 art:ART('#0d3b3a','<rect x="30" y="50" width="260" height="22" rx="11" fill="#fff" fill-opacity=".2"/><rect x="30" y="50" width="170" height="22" rx="11" fill="#2fd27a"/><rect x="30" y="100" width="260" height="22" rx="11" fill="#fff" fill-opacity=".2"/><rect x="30" y="100" width="120" height="22" rx="11" fill="#5aa8ff"/>')},
 g=>{const GOAL=40;let host,n=[0,0],ph='idle',cd=0,done=false,sendT=0,tm=[];
  const clear=()=>{tm.forEach(clearTimeout);tm=[]};
  function count(from){ph='cd';cd=3;const step=()=>{if(g.S.mode!=='play'||ph!=='cd')return;SH.tone(cd?440:880,.12,'square',.06);if(cd===0){ph='run';return}cd--;tm.push(setTimeout(step,800))};step()}
  function tap(){if(ph!=='run'||done)return;n[0]++;SH.tone(500+n[0]*8,.03,'square',.03);g.S.send('c',{n:n[0]});if(host&&n[0]>=GOAL)fin(0)}
  function fin(w){if(done)return;done=true;ph='end';g.S.send('w',{w:w===0?(host?'h':'g'):(host?'g':'h')});g.end(w===0,n[0]+' : '+n[1]+' Tipps',500)}
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;tap()});
  g.key=(e,d)=>{if(d&&e.code==='Space'){e.preventDefault&&e.preventDefault();tap()}};
  g.draw(t=>{const c=g.c;c.fillStyle='#0d3b3a';c.fillRect(0,0,g.W,g.H);
    const bar=(y,v,col,lab)=>{c.fillStyle='rgba(255,255,255,.14)';c.beginPath();c.roundRect?c.roundRect(30,y,300,34,17):c.rect(30,y,300,34);c.fill();const w=Math.max(34,300*Math.min(1,v/GOAL));c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(30,y,w,34,17):c.rect(30,y,w,34);c.fill();g.txt(lab+' '+v,30+w-14,y+25,20,'#10201c','right')};
    bar(70,n[1],'#5aa8ff','Gegner');bar(130,n[0],'#2fd27a','Du');
    c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.arc(g.W/2,300,92,0,7);c.fill();
    g.txt(ph==='cd'?(cd||'LOS!'):ph==='run'?'TIPPEN!':ph==='end'?'Ziel!':'Tipp-Rennen',g.W/2,ph==='cd'?318:312,ph==='cd'?72:40,'#fff');
    g.txt('Erster mit '+GOAL+' Tipps gewinnt · Siege '+g.tally[0]+' : '+g.tally[1],g.W/2,g.H-18,14,'rgba(255,255,255,.5)')});
  g.upd(()=>{});
  return{onStart(h,d,re){clear();host=h;done=false;n=[0,0];ph='cd';cd=3;if(host){tm.push(setTimeout(()=>{if(g.S.mode==='play'){g.S.send('g',{});count()}},800))}},
   onMsg(o){if(o.k==='g')count();else if(o.k==='c'){n[1]=o.n;if(host&&n[1]>=GOAL&&!done)fin(1)}else if(o.k==='w'&&!host&&!done){done=true;ph='end';g.end(o.w==='g',n[0]+' : '+n[1]+' Tipps',500)}},
   onLeave(){clear();done=true;ph='idle'}}});
}
