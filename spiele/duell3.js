/* Zu zweit, Etappe 1: Denk- und Brettspiele (abwechselnd). Gemeinsamer Baukasten turnGame in SH.duo.turnGame. */
{
const mk=SH.duo.mk,ART=SH.duo.ART;
const C=['#ff7a2f','#5aa8ff'],BG='#14183a';
function turnGame(def,spec){mk(def,g=>{let mine=0,turn=0,over=false,busy=false,win=null,hov=null;
 const init=(host,re)=>{mine=host?0:1;g.starter=re?1-(g.starter||0):0;turn=g.starter;over=false;busy=false;win=null;spec.init(g,g.S.rnd())};
 function app(m,p){const r=spec.apply(m,p)||{};if(r.win!=null){over=true;win=r.win;g.end(r.win===mine,r.label||'',800)}else if(r.draw){over=true;g.tie(r.label)}else turn=r.next!=null?r.next:1-p;if(r.delay){busy=true;setTimeout(()=>{busy=false;spec.after&&spec.after()},r.delay)}}
 g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||g.S.mode!=='play'||over||busy||turn!==mine)return;hov=g.s.pos(e);const m=spec.click(hov,mine);if(m){g.S.send('d',m);app(m,mine)}});
 g.s.el.addEventListener('pointermove',e=>{hov=g.s.pos(e)});
 g.draw(t=>{const c=g.c,ok=g.S.mode==='play'&&!over;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);
  const my=ok&&turn===mine;
  g.txt(over?(win==null?'Unentschieden':win===mine?'Gewonnen!':'Verloren'):!ok?def.name:busy?'…':my?'Du bist dran':'Gegner ist dran',g.W/2,40,28,my&&!busy?C[mine]:'#fff');
  c.fillStyle=C[mine];c.beginPath();c.arc(g.W/2-60,62,8,0,7);c.fill();g.txt('Du',g.W/2-48,68,16,'rgba(255,255,255,.75)','left');
  g.txt('Siege '+g.tally[0]+' : '+g.tally[1],g.W/2+70,68,16,'rgba(255,255,255,.75)','center');
  spec.paint(c,{t,mine,turn,over,win,hov,my:my&&!busy,busy})});
 g.starter=0;init(true,false);
 return{onStart(h,d,re){init(h,re)},onMsg(o){if(o.k==='d'&&!over&&turn!==mine)app(o,1-mine)},onLeave(){over=true}}})}
SH.duo.turnGame=turnGame;
const inb=(r,c,R,Cn)=>r>=0&&r<R&&c>=0&&c<Cn;
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}

/* 1) Kreuz und Kreis */
{let b,wl,last;const X0=36,Y0=110,CS=96,L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
turnGame({id:'ttt',name:'Kreuz und Kreis',color:'#2fd27a',h:460,
 desc:'Das Klassiker-Duell: Drei in einer Reihe gewinnt.',help:'Tippe auf ein freies Feld. Wer zuerst drei Zeichen in einer Reihe hat (waagerecht, senkrecht oder schräg), gewinnt. Der Gastgeber fängt an, bei der Revanche wechselt es.',
 art:ART('#102a43','<path d="M120 30v120M200 30v120M70 70h180M70 110h180" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/><path d="M80 40l30 22M110 40l-30 22" stroke="#ff7a2f" stroke-width="8" stroke-linecap="round"/><circle cx="160" cy="90" r="16" fill="none" stroke="#5aa8ff" stroke-width="8"/>')},
{init(){b=Array(9).fill(-1);wl=null;last=-1},
 click(p){const col=Math.floor((p.x-X0)/CS),row=Math.floor((p.y-Y0)/CS);if(!inb(row,col,3,3))return null;const i=row*3+col;return b[i]<0?{i}:null},
 apply(m,p){b[m.i]=p;last=m.i;for(const l of L)if(l.every(i=>b[i]===p)){wl=l;return{win:p}}if(b.every(x=>x>=0))return{draw:1}},
 paint(c,o){c.lineCap='round';c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=6;c.beginPath();for(let i=1;i<3;i++){c.moveTo(X0+i*CS,Y0+8);c.lineTo(X0+i*CS,Y0+3*CS-8);c.moveTo(X0+8,Y0+i*CS);c.lineTo(X0+3*CS-8,Y0+i*CS)}c.stroke();
  for(let i=0;i<9;i++){const x=X0+(i%3)*CS+CS/2,y=Y0+Math.floor(i/3)*CS+CS/2;
   if(b[i]===0){c.strokeStyle=C[0];c.lineWidth=10;c.beginPath();c.moveTo(x-24,y-24);c.lineTo(x+24,y+24);c.moveTo(x+24,y-24);c.lineTo(x-24,y+24);c.stroke()}
   else if(b[i]===1)circ(c,x,y,27,C[1],10);
   else if(o.my&&o.hov){const col=Math.floor((o.hov.x-X0)/CS),row=Math.floor((o.hov.y-Y0)/CS);if(row*3+col===i)circ(c,x,y,10,'rgba(255,255,255,.25)')}}
  if(wl){c.strokeStyle='#fff';c.lineWidth=5;const a=wl[0],z=wl[2];c.beginPath();c.moveTo(X0+(a%3)*CS+CS/2,Y0+Math.floor(a/3)*CS+CS/2);c.lineTo(X0+(z%3)*CS+CS/2,Y0+Math.floor(z/3)*CS+CS/2);c.stroke()}}})}

/* 2) Funken-Fünf (9x9, fünf in einer Reihe) */
{let b,last,N=9,CS=38,X0=9,Y0=100;
turnGame({id:'fuenf',name:'Funken-Fünf',color:'#ffd23f',h:480,
 desc:'Fünf Funken in einer Reihe auf einem großen Brett. Mehr Platz, mehr Tricks als bei Drei oder Vier!',help:'Setze abwechselnd einen Funken auf ein freies Feld. Wer zuerst fünf in einer Reihe hat (waagerecht, senkrecht oder schräg), gewinnt. Blockiere den Gegner rechtzeitig!',
 art:ART('#2b1d4a',[0,1,2,3,4].map(i=>'<circle cx="'+(70+i*45)+'" cy="'+(130-i*20)+'" r="15" fill="#ffd23f"/>').join('')+'<circle cx="115" cy="60" r="15" fill="#5aa8ff"/><circle cx="205" cy="60" r="15" fill="#5aa8ff"/>')},
{init(){b=Array.from({length:N},()=>Array(N).fill(-1));last=null},
 click(p){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);return inb(r,c,N,N)&&b[r][c]<0?{r,c}:null},
 apply(m,p){b[m.r][m.c]=p;last=m;for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){let n=1;for(const s of[1,-1]){let i=m.r+dr*s,j=m.c+dc*s;while(inb(i,j,N,N)&&b[i][j]===p){n++;i+=dr*s;j+=dc*s}}if(n>=5)return{win:p}}if(b.every(r=>r.every(x=>x>=0)))return{draw:1}},
 paint(c,o){rr(c,X0-4,Y0-4,N*CS+8,N*CS+8,10,'#2c2f66');c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1.5;c.beginPath();for(let i=0;i<N;i++){c.moveTo(X0+i*CS+CS/2,Y0+CS/2);c.lineTo(X0+i*CS+CS/2,Y0+N*CS-CS/2);c.moveTo(X0+CS/2,Y0+i*CS+CS/2);c.lineTo(X0+N*CS-CS/2,Y0+i*CS+CS/2)}c.stroke();
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*CS+CS/2,y=Y0+r*CS+CS/2;if(b[r][q]>=0){circ(c,x,y,CS/2-5,C[b[r][q]]);if(last&&last.r===r&&last.c===q)circ(c,x,y,6,'#fff')}else if(o.my&&o.hov&&Math.floor((o.hov.x-X0)/CS)===q&&Math.floor((o.hov.y-Y0)/CS)===r)circ(c,x,y,CS/2-8,'rgba(255,255,255,.2)')}}})}

/* 3) Farbenwende (Reversi) */
{let b,N=8,CS=42,X0=12,Y0=92;
const D=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
const flips=(r,c,p)=>{if(b[r][c]>=0)return[];const out=[];for(const[dr,dc]of D){const line=[];let i=r+dr,j=c+dc;while(inb(i,j,N,N)&&b[i][j]===1-p){line.push([i,j]);i+=dr;j+=dc}if(line.length&&inb(i,j,N,N)&&b[i][j]===p)out.push(...line)}return out};
const has=p=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(flips(r,c,p).length)return true;return false};
const cnt=p=>b.reduce((a,r)=>a+r.filter(x=>x===p).length,0);
turnGame({id:'wende',name:'Farbenwende',color:'#2fd27a',h:470,
 desc:'Setze Steine so, dass du die des Gegners einklammerst und umdrehst. Wer am Ende die meisten hat, gewinnt.',help:'Du darfst nur auf Felder setzen, bei denen du mindestens einen gegnerischen Stein einklammerst (kleine Punkte zeigen dir diese Felder). Die eingeklammerten Steine drehen sich um. Wenn jemand nicht setzen kann, ist der andere nochmal dran. Wer am Ende die meisten Steine hat, gewinnt.',
 art:ART('#0e3b2a','<circle cx="110" cy="90" r="34" fill="#ff7a2f"/><circle cx="170" cy="90" r="34" fill="#5aa8ff"/><circle cx="230" cy="90" r="34" fill="#ff7a2f"/>')},
{init(){b=Array.from({length:N},()=>Array(N).fill(-1));b[3][3]=b[4][4]=1;b[3][4]=b[4][3]=0},
 click(p,me){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);return inb(r,c,N,N)&&flips(r,c,me).length?{r,c}:null},
 apply(m,p){for(const[i,j]of flips(m.r,m.c,p))b[i][j]=p;b[m.r][m.c]=p;const n=1-p;let next;if(has(n))next=n;else if(has(p))next=p;else{const a=cnt(0),z=cnt(1);const lab=a+' : '+z+' Steine';return a===z?{draw:1,label:lab}:{win:a>z?0:1,label:lab}}return{next}},
 paint(c,o){rr(c,X0-4,Y0-4,N*CS+8,N*CS+8,10,'#1f7a4a');c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1.5;for(let i=0;i<=N;i++){c.beginPath();c.moveTo(X0+i*CS,Y0);c.lineTo(X0+i*CS,Y0+N*CS);c.moveTo(X0,Y0+i*CS);c.lineTo(X0+N*CS,Y0+i*CS);c.stroke()}
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*CS+CS/2,y=Y0+r*CS+CS/2;if(b[r][q]>=0)circ(c,x,y,CS/2-4,C[b[r][q]]);else if(o.my&&flips(r,q,o.mine).length)circ(c,x,y,5,'rgba(255,255,255,.55)')}
  c.font='400 20px "Lilita One",Nunito';c.textAlign='center';c.fillStyle=C[0];c.fillText('Orange '+cnt(0),110,Y0+N*CS+34);c.fillStyle=C[1];c.fillText('Blau '+cnt(1),250,Y0+N*CS+34)}})}

/* 4) Kästchenkrieg */
{let h,v,own,sc,N=5,CS=56,X0=40,Y0=100;
turnGame({id:'kaesten',name:'Kästchenkrieg',color:'#ff4d6d',h:440,
 desc:'Zeichne Striche zwischen den Punkten. Wer ein Kästchen schließt, bekommt es und darf nochmal.',help:'Tippe zwischen zwei Punkte, um einen Strich zu ziehen. Schließt dein Strich ein Kästchen, gehört es dir und du darfst gleich nochmal. Wer am Ende die meisten Kästchen hat, gewinnt.',
 art:ART('#1c1b3a','<g fill="#fff">'+[0,1,2].map(i=>[0,1,2].map(j=>'<circle cx="'+(100+i*60)+'" cy="'+(40+j*50)+'" r="6"/>').join('')).join('')+'</g><path d="M100 40h60v50h-60z" fill="#ff7a2f" fill-opacity=".5" stroke="#ff7a2f" stroke-width="5"/><path d="M160 90h60" stroke="#5aa8ff" stroke-width="5"/>')},
{init(){h=Array.from({length:N+1},()=>Array(N).fill(-1));v=Array.from({length:N},()=>Array(N+1).fill(-1));own=Array.from({length:N},()=>Array(N).fill(-1));sc=[0,0]},
 click(p){let best=null,bd=CS*.34;for(let r=0;r<=N;r++)for(let c=0;c<N;c++)if(h[r][c]<0){const d=Math.hypot(p.x-(X0+c*CS+CS/2),p.y-(Y0+r*CS));if(d<bd){bd=d;best={t:'h',r,c}}}
  for(let r=0;r<N;r++)for(let c=0;c<=N;c++)if(v[r][c]<0){const d=Math.hypot(p.x-(X0+c*CS),p.y-(Y0+r*CS+CS/2));if(d<bd){bd=d;best={t:'v',r,c}}}return best},
 apply(m,p){(m.t==='h'?h:v)[m.r][m.c]=p;let got=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(own[r][c]<0&&h[r][c]>=0&&h[r+1][c]>=0&&v[r][c]>=0&&v[r][c+1]>=0){own[r][c]=p;sc[p]++;got++}
  if(sc[0]+sc[1]===N*N){const lab=sc[0]+' : '+sc[1]+' Kästchen';return sc[0]===sc[1]?{draw:1,label:lab}:{win:sc[0]>sc[1]?0:1,label:lab}}return{next:got?p:1-p}},
 paint(c,o){for(let r=0;r<N;r++)for(let q=0;q<N;q++)if(own[r][q]>=0){c.globalAlpha=.45;rr(c,X0+q*CS+4,Y0+r*CS+4,CS-8,CS-8,8,C[own[r][q]]);c.globalAlpha=1}
  c.lineCap='round';c.lineWidth=7;for(let r=0;r<=N;r++)for(let q=0;q<N;q++){if(h[r][q]>=0){c.strokeStyle=C[h[r][q]];c.beginPath();c.moveTo(X0+q*CS+6,Y0+r*CS);c.lineTo(X0+q*CS+CS-6,Y0+r*CS);c.stroke()}}
  for(let r=0;r<N;r++)for(let q=0;q<=N;q++)if(v[r][q]>=0){c.strokeStyle=C[v[r][q]];c.beginPath();c.moveTo(X0+q*CS,Y0+r*CS+6);c.lineTo(X0+q*CS,Y0+r*CS+CS-6);c.stroke()}
  for(let r=0;r<=N;r++)for(let q=0;q<=N;q++)circ(c,X0+q*CS,Y0+r*CS,5.5,'#fff');
c.font='400 20px "Lilita One",Nunito';c.textAlign='center';c.fillStyle=C[0];c.fillText('Orange '+sc[0],110,Y0+N*CS+40);c.fillStyle=C[1];c.fillText('Blau '+sc[1],250,Y0+N*CS+40)}})}

/* 5) Memory-Duell */
{let card,face,own,fl,sc,N=20,COLS=4,CS=76,X0=28,Y0=92;const E=['🦊','🐙','🚀','🍕','⚡','🎸','🐳','🌵','🍩','👾'];
const flush=()=>{if(fl.length===2){for(const i of fl)if(face[i]===1)face[i]=0;fl=[]}};
turnGame({id:'memo',name:'Memory-Duell',color:'#b46bff',h:530,
 desc:'Finde Pärchen! Wer ein Paar aufdeckt, darf nochmal. Wer am Ende die meisten Paare hat, gewinnt.',help:'Decke nacheinander zwei Karten auf. Passen sie zusammen, gehört das Paar dir und du bist nochmal dran. Sonst drehen sie sich wieder um und der andere ist dran. Merk dir, was der Gegner aufdeckt!',
 art:ART('#2a1250','<rect x="60" y="40" width="60" height="90" rx="10" fill="#b46bff"/><rect x="140" y="40" width="60" height="90" rx="10" fill="#fff"/><text x="170" y="100" font-size="40" text-anchor="middle">🚀</text><rect x="220" y="40" width="60" height="90" rx="10" fill="#b46bff"/>')},
{init(g,rnd){const d=[];E.forEach((e,i)=>{d.push(i,i)});for(let i=d.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[d[i],d[j]]=[d[j],d[i]]}card=d;face=Array(N).fill(0);own=Array(N).fill(-1);fl=[];sc=[0,0]},
 click(p){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS),i=r*COLS+c;return inb(r,c,N/COLS,COLS)&&face[i]===0&&fl.length<2?{i}:null},
 apply(m,p){flush();if(face[m.i]!==0)return{next:p};face[m.i]=1;fl.push(m.i);if(fl.length===1)return{next:p};const[a,z]=fl;
  if(card[a]===card[z]){face[a]=face[z]=2;own[a]=own[z]=p;sc[p]++;fl=[];if(sc[0]+sc[1]===N/2){const lab=sc[0]+' : '+sc[1]+' Paare';return sc[0]===sc[1]?{draw:1,label:lab}:{win:sc[0]>sc[1]?0:1,label:lab}}return{next:p}}
  return{next:1-p,delay:1100}},
 after(){flush()},
 paint(c,o){for(let i=0;i<N;i++){const x=X0+(i%COLS)*CS+4,y=Y0+Math.floor(i/COLS)*CS+4,w=CS-8;
   if(face[i]===0)rr(c,x,y,w,w,12,'#6a3fb5');else rr(c,x,y,w,w,12,face[i]===2?C[own[i]]:'#fff');
   if(face[i]===0){c.font='400 28px "Lilita One"';c.textAlign='center';c.fillStyle='rgba(255,255,255,.35)';c.fillText('?',x+w/2,y+w/2+10)}
   else{c.font='34px sans-serif';c.textAlign='center';c.fillStyle='#000';c.globalAlpha=face[i]===2?.6:1;c.fillText(E[card[i]],x+w/2,y+w/2+12);c.globalAlpha=1}}
  c.font='400 20px "Lilita One",Nunito';c.textAlign='center';c.fillStyle=C[0];c.fillText('Orange '+sc[0],110,Y0+5*CS+32);c.fillStyle=C[1];c.fillText('Blau '+sc[1],250,Y0+5*CS+32)}})}
}
