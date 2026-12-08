/* Zu zweit, Etappe 4: Denk- und Brettspiele II (abwechselnd). Baukasten: SH.duo.turnGame */
{
const tg=SH.duo.turnGame,ART=SH.duo.ART,C=['#ff7a2f','#5aa8ff'];
const inb=(r,c,R,Cn)=>r>=0&&r<R&&c>=0&&c<Cn;
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
const T=(c,s,x,y,sz,col,al)=>{c.font='400 '+sz+'px "Lilita One",Nunito,sans-serif';c.textAlign=al||'center';c.fillStyle=col||'#fff';c.fillText(s,x,y)};
const scoreLine=(c,a,b,y)=>{T(c,'Orange '+a,110,y,20,C[0]);T(c,'Blau '+b,250,y,20,C[1])};

/* 1) Sturmlauf (Breakthrough 6x6) */
{const N=6,CS=52,X0=24,Y0=96;let b,sel;
const dirs=p=>p===0?-1:1;
const legal=(r,c,p)=>{const o=[],d=dirs(p);for(const dc of[-1,0,1]){const rr_=r+d,cc=c+dc;if(!inb(rr_,cc,N,N))continue;if(dc===0?b[rr_][cc]<0:b[rr_][cc]!==p)o.push([rr_,cc])}return o};
const any=p=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(b[r][c]===p&&legal(r,c,p).length)return true;return false};
tg({id:'sturm',name:'Sturmlauf',color:'#e0582f',h:450,
 desc:'Schicke deine Reihe nach vorn und brich durch die Linien des Gegners. Wer zuerst die gegnerische Grundlinie erreicht, gewinnt.',help:'Tippe eine eigene Figur an und dann ein Zielfeld: ein Feld geradeaus oder schräg nach vorn. Schräg darfst du eine gegnerische Figur schlagen. Wer zuerst die letzte Reihe des Gegners erreicht (oder alle Figuren schlägt), gewinnt.',
 art:ART('#2a1a14','<g>'+[0,1,2,3,4].map(i=>'<circle cx="'+(70+i*45)+'" cy="140" r="15" fill="#ff7a2f"/><circle cx="'+(70+i*45)+'" cy="40" r="15" fill="#5aa8ff"/>').join('')+'</g><path d="M115 125L160 55" stroke="#fff" stroke-width="4" stroke-dasharray="6 6"/>')},
{init(){b=Array.from({length:N},(_,r)=>Array(N).fill(r<2?1:r>=N-2?0:-1));sel=null},
 click(p,me){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);if(!inb(r,c,N,N))return null;
  if(sel&&legal(sel[0],sel[1],me).some(m=>m[0]===r&&m[1]===c)){const m={a:sel,r,c};sel=null;return m}
  if(b[r][c]===me&&legal(r,c,me).length)sel=[r,c];else sel=null;return null},
 apply(m,p){b[m.a[0]][m.a[1]]=-1;b[m.r][m.c]=p;sel=null;if(m.r===(p===0?0:N-1))return{win:p,label:'Durchgebrochen'};
  let foe=0;for(const r of b)for(const x of r)if(x===1-p)foe++;if(!foe)return{win:p,label:'Alle geschlagen'};if(!any(1-p))return{win:p,label:'Gegner blockiert'}},
 paint(c,o){for(let r=0;r<N;r++)for(let q=0;q<N;q++){rr(c,X0+q*CS+1,Y0+r*CS+1,CS-2,CS-2,6,(r+q)%2?'#3a3f78':'#2c3060')}
  if(sel&&o.my)for(const m of legal(sel[0],sel[1],o.mine))rr(c,X0+m[1]*CS+1,Y0+m[0]*CS+1,CS-2,CS-2,6,'rgba(255,210,63,.45)');
  for(let r=0;r<N;r++)for(let q=0;q<N;q++)if(b[r][q]>=0){circ(c,X0+q*CS+CS/2,Y0+r*CS+CS/2,19,C[b[r][q]]);if(sel&&sel[0]===r&&sel[1]===q&&o.my)circ(c,X0+q*CS+CS/2,Y0+r*CS+CS/2,19,'#fff',4)}
  T(c,o.my?'Figur antippen, dann Ziel':'',180,Y0+N*CS+34,15,'rgba(255,255,255,.7)')}})}

/* 2) Dreierwanderer (Achi) */
{const X0=36,Y0=110,CS=96;let b,pl,mv,sel;
const nb=(i,j)=>{const r=Math.floor(i/3),c=i%3,r2=Math.floor(j/3),c2=j%3;return i!==j&&Math.abs(r-r2)<=1&&Math.abs(c-c2)<=1};
const L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
tg({id:'achi',name:'Dreierwanderer',color:'#1fc8a5',h:470,
 desc:'Jeder hat nur drei Steine: erst setzen, dann wandern. Wer drei in eine Reihe bringt, gewinnt.',help:'Zuerst setzt ihr abwechselnd je drei Steine auf freie Punkte. Danach tippst du einen eigenen Stein an und dann einen freien Nachbarpunkt (auch schräg), um ihn zu verschieben. Drei in einer Reihe gewinnt. Nach 40 Zügen ohne Sieger ist es unentschieden.',
 art:ART('#10332e','<path d="M80 40h160M80 90h160M80 140h160M80 40v100M160 40v100M240 40v100M80 40l160 100M240 40L80 140" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><circle cx="80" cy="40" r="14" fill="#ff7a2f"/><circle cx="160" cy="90" r="14" fill="#ff7a2f"/><circle cx="240" cy="140" r="14" fill="#5aa8ff"/>')},
{init(){b=Array(9).fill(-1);pl=[0,0];mv=0;sel=-1},
 click(p,me){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);if(!inb(r,c,3,3))return null;const i=r*3+c;
  if(pl[me]<3)return b[i]<0?{t:'p',i}:null;
  if(sel>=0&&b[i]<0&&nb(sel,i)){const m={t:'m',a:sel,i};sel=-1;return m}
  sel=b[i]===me?i:-1;return null},
 apply(m,p){if(m.t==='p'){b[m.i]=p;pl[p]++}else{b[m.a]=-1;b[m.i]=p}sel=-1;mv++;for(const l of L)if(l.every(i=>b[i]===p))return{win:p,label:'Drei in einer Reihe'};if(mv>=40)return{draw:1}},
 paint(c,o){c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=4;c.beginPath();for(let i=0;i<3;i++){c.moveTo(X0+CS/2,Y0+i*CS+CS/2);c.lineTo(X0+2.5*CS,Y0+i*CS+CS/2);c.moveTo(X0+i*CS+CS/2,Y0+CS/2);c.lineTo(X0+i*CS+CS/2,Y0+2.5*CS)}c.moveTo(X0+CS/2,Y0+CS/2);c.lineTo(X0+2.5*CS,Y0+2.5*CS);c.moveTo(X0+2.5*CS,Y0+CS/2);c.lineTo(X0+CS/2,Y0+2.5*CS);c.stroke();
  for(let i=0;i<9;i++){const x=X0+(i%3)*CS+CS/2,y=Y0+Math.floor(i/3)*CS+CS/2;if(b[i]>=0){circ(c,x,y,26,C[b[i]]);if(sel===i&&o.my)circ(c,x,y,26,'#fff',4)}else{circ(c,x,y,8,'rgba(255,255,255,.35)');if(o.my&&sel>=0&&nb(sel,i))circ(c,x,y,16,'rgba(255,210,63,.6)')}}
  T(c,o.my?(pl[o.mine]<3?'Setze einen Stein ('+pl[o.mine]+'/3)':'Stein antippen, dann Nachbarpunkt'):'',180,Y0+3*CS+30,15,'rgba(255,255,255,.7)')}})}

/* 3) Funken-Hex (7x7) */
{const N=7,S=34,X0=10,Y0=104,RH=30;let b,last;
const ctr=(r,c)=>[X0+(c+r*.5)*S+S/2+8,Y0+r*RH+S/2];
const NB=[[0,1],[0,-1],[1,0],[-1,0],[-1,1],[1,-1]];
const conn=p=>{const seen=new Set(),st=[];for(let i=0;i<N;i++){const r=p===0?0:i,c=p===0?i:0;if(b[r][c]===p){seen.add(r*N+c);st.push([r,c])}}
  while(st.length){const[r,c]=st.pop();if(p===0?r===N-1:c===N-1)return true;for(const[dr,dc]of NB){const a=r+dr,d=c+dc;if(inb(a,d,N,N)&&b[a][d]===p&&!seen.has(a*N+d)){seen.add(a*N+d);st.push([a,d])}}}return false};
const hex=(c,x,y,r,col,ring)=>{c.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}c.closePath();if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
tg({id:'hex',name:'Funken-Hex',color:'#b46bff',h:400,
 desc:'Baue eine Brücke aus Sechsecken von deiner Seite zur gegenüberliegenden. Es gibt nie ein Unentschieden!',help:'Orange verbindet oben mit unten, Blau verbindet links mit rechts. Tippe abwechselnd auf freie Felder. Wer zuerst eine lückenlose Kette zwischen seinen beiden Seiten hat, gewinnt. Blockiere den Gegner und baue gleichzeitig deine eigene Kette.',
 art:ART('#241547','<g>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>'<path transform="translate('+(60+c*40+r*20)+' '+(25+r*32)+')" d="M0-17l15 8.5v17L0 17-15 8.5v-17z" fill="'+((r+c)%4==0?'#ff7a2f':(r+c)%4==1?'#5aa8ff':'#3a2a66')+'" stroke="#fff" stroke-opacity=".4"/>').join('')).join('')+'</g>')},
{init(){b=Array.from({length:N},()=>Array(N).fill(-1));last=null},
 click(p){let best=null,bd=17;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(b[r][c]<0){const[x,y]=ctr(r,c),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best={r,c}}}return best},
 apply(m,p){b[m.r][m.c]=p;last=m;if(conn(p))return{win:p,label:'Brücke gebaut'}},
 paint(c,o){c.lineCap='round';c.lineWidth=6;for(const[col,x1,y1,x2,y2]of[[0,0,-1,0,1],[1,-1,0,1,0]]){}
  const e=(p,a)=>{c.strokeStyle=C[p];c.lineWidth=6;c.beginPath();if(p===0){const[x1,y1]=ctr(0,0),[x2,y2]=ctr(0,N-1);c.moveTo(x1-S/2,y1-S/2);c.lineTo(x2+S/2,y2-S/2);const[x3,y3]=ctr(N-1,0),[x4,y4]=ctr(N-1,N-1);c.moveTo(x3-S/2,y3+S/2);c.lineTo(x4+S/2,y4+S/2)}else{const[x1,y1]=ctr(0,0),[x2,y2]=ctr(N-1,0);c.moveTo(x1-S/2-2,y1-S/2);c.lineTo(x2-S/2-2,y2+S/2);const[x3,y3]=ctr(0,N-1),[x4,y4]=ctr(N-1,N-1);c.moveTo(x3+S/2+2,y3-S/2);c.lineTo(x4+S/2+2,y4+S/2)}c.stroke()};e(0);e(1);
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const[x,y]=ctr(r,q);hex(c,x,y,S/2-1,b[r][q]<0?'#3a2a66':C[b[r][q]]);hex(c,x,y,S/2-1,'rgba(255,255,255,.25)',1.5);if(last&&last.r===r&&last.c===q)circ(c,x,y,4,'#fff')}
  T(c,'Orange: oben ↔ unten · Blau: links ↔ rechts',180,Y0+N*RH+40,14,'rgba(255,255,255,.7)')}})}

/* 4) Kettenreaktion (5x6) */
{const NC=5,NR=6,CS=56,X0=40,Y0=96;let n,ow,moves;
const crit=(r,c)=>(r>0)+(r<NR-1)+(c>0)+(c<NC-1);
const total=p=>{let s=0;for(let r=0;r<NR;r++)for(let c=0;c<NC;c++)if(ow[r][c]===p)s+=n[r][c];return s};
tg({id:'kette',name:'Kettenreaktion',color:'#ff4d6d',h:470,
 desc:'Fülle Felder mit Funken, bis sie explodieren und die Nachbarfelder anstecken. Erobere alles vom Gegner!',help:'Tippe auf ein leeres oder eigenes Feld, um einen Funken hinzuzufügen. Ist ein Feld voll (Ecken 2, Rand 3, innen 4), explodiert es und gibt je einen Funken an die Nachbarn ab, die dadurch dir gehören. So entstehen Ketten! Wer dem Gegner alle Funken wegnimmt, gewinnt.',
 art:ART('#2a1020','<g>'+[0,1,2].map(i=>'<circle cx="'+(90+i*70)+'" cy="90" r="28" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>').join('')+'</g><circle cx="160" cy="90" r="10" fill="#ff7a2f"/><circle cx="90" cy="90" r="10" fill="#5aa8ff"/><path d="M130 90h-20M190 90h20" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>')},
{init(){n=Array.from({length:NR},()=>Array(NC).fill(0));ow=Array.from({length:NR},()=>Array(NC).fill(-1));moves=0},
 click(p,me){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);return inb(r,c,NR,NC)&&(ow[r][c]<0||ow[r][c]===me)?{r,c}:null},
 apply(m,p){moves++;n[m.r][m.c]++;ow[m.r][m.c]=p;for(let it=0;it<400;it++){let any=false;for(let r=0;r<NR;r++)for(let c=0;c<NC;c++)if(n[r][c]>=crit(r,c)){any=true;n[r][c]-=crit(r,c);if(!n[r][c])ow[r][c]=-1;for(const[dr,dc]of[[0,1],[0,-1],[1,0],[-1,0]]){const a=r+dr,d=c+dc;if(inb(a,d,NR,NC)){n[a][d]++;ow[a][d]=p}}}if(!any)break;if(total(1-p)===0&&moves>2)break}
  if(moves>=2){if(total(1-p)===0)return{win:p,label:'Alles erobert'};if(total(p)===0)return{win:1-p,label:'Alles verloren'}}},
 paint(c,o){for(let r=0;r<NR;r++)for(let q=0;q<NC;q++){const x=X0+q*CS,y=Y0+r*CS;rr(c,x+2,y+2,CS-4,CS-4,8,ow[r][q]<0?'#2c2f66':'#2c2f66');if(ow[r][q]>=0){c.globalAlpha=.25;rr(c,x+2,y+2,CS-4,CS-4,8,C[ow[r][q]]);c.globalAlpha=1}
   const k=n[r][q];const pos=[[0,0],[-9,0],[9,0],[0,-9],[0,9]];for(let i=0;i<k;i++){const a=k===1?[0,0]:k===2?[[-9,0],[9,0]][i]:k===3?[[-10,6],[10,6],[0,-10]][i]:[[-9,-9],[9,-9],[-9,9],[9,9]][i];circ(c,x+CS/2+a[0],y+CS/2+a[1],7,C[ow[r][q]])}
   T(c,String(crit(r,q)),x+CS-9,y+CS-7,11,'rgba(255,255,255,.35)')}
  scoreLine(c,total(0),total(1),Y0+NR*CS+30)}})}

/* 5) Bohnenmulde (Kalaha) */
{let p_,over;const px=i=>70+i*44;
const store=p=>p?13:6,pitsOf=p=>p?[7,8,9,10,11,12]:[0,1,2,3,4,5];
const where=i=>{if(i===6)return[322,240];if(i===13)return[38,240];return i<6?[px(i)+0,290]:[px(12-i)+0,190]};
tg({id:'bohne',name:'Bohnenmulde',color:'#c98a3d',h:420,
 desc:'Das uralte Muldenspiel (Mancala): Verteile Bohnen, sammle sie in deiner Schatzmulde und schnapp dem Gegner welche weg.',help:'Tippe auf eine deiner Mulden (untere Reihe). Die Bohnen werden gegen den Uhrzeigersinn je eine pro Mulde verteilt, auch in deine Schatzmulde rechts, aber nicht in die des Gegners. Landet die letzte Bohne in deiner Schatzmulde, bist du nochmal dran. Landet sie in einer leeren eigenen Mulde, nimmst du alle Bohnen gegenüber mit. Wer am Ende mehr Bohnen in der Schatzmulde hat, gewinnt.',
 art:ART('#3b2410','<rect x="30" y="50" width="260" height="80" rx="40" fill="#8b5a2b"/>'+[0,1,2,3,4,5].map(i=>'<circle cx="'+(65+i*38)+'" cy="75" r="13" fill="#5a3a1c"/><circle cx="'+(65+i*38)+'" cy="105" r="13" fill="#5a3a1c"/>').join('')+'<circle cx="100" cy="75" r="5" fill="#ffd23f"/><circle cx="175" cy="105" r="5" fill="#ffd23f"/>')},
{init(){p_=Array(14).fill(4);p_[6]=p_[13]=0;over=false},
 click(p,me){for(const i of pitsOf(me)){const[x,y]=where(i);if(Math.hypot(p.x-x,p.y-y)<24&&p_[i]>0)return{i}}return null},
 apply(m,p){let k=p_[m.i],i=m.i;p_[i]=0;while(k>0){i=(i+1)%14;if(i===store(1-p))continue;p_[i]++;k--}
  const own=pitsOf(p);if(own.includes(i)&&p_[i]===1&&p_[12-i]>0){p_[store(p)]+=p_[i]+p_[12-i];p_[i]=p_[12-i]=0}
  const e0=pitsOf(0).every(j=>!p_[j]),e1=pitsOf(1).every(j=>!p_[j]);
  if(e0||e1){for(const q of[0,1])for(const j of pitsOf(q)){p_[store(q)]+=p_[j];p_[j]=0}const a=p_[6],b=p_[13],lab=a+' : '+b+' Bohnen';return a===b?{draw:1,label:lab}:{win:a>b?0:1,label:lab}}
  return{next:i===store(p)?p:1-p}},
 paint(c,o){rr(c,6,128,348,200,100,'#8b5a2b');
  for(let i=0;i<14;i++){const[x,y]=where(i),st=i===6||i===13;if(st){rr(c,x-24,y-64,48,128,24,'#5a3a1c')}else circ(c,x,y,22,'#5a3a1c');
   const k=p_[i];T(c,String(k),x,st?y+10:y+8,st?30:22,st?(i===6?C[0]:C[1]):'#ffe9b8');if(!st&&k>0&&o.my&&pitsOf(o.mine).includes(i))circ(c,x,y,22,'rgba(255,210,63,.7)',3)}
  T(c,'Orange: unten → rechts',180,350,14,C[0]);T(c,'Blau: oben ← links',180,370,14,C[1])}})}

/* 6) Würfelwette (Pig bis 50) */
{let tot,pts,die,rnd,GOAL=50;
tg({id:'wuerfel',name:'Würfelwette',color:'#ffd23f',h:430,
 desc:'Wie weit traust du dich? Würfle weiter und sammle Punkte, aber bei einer 1 ist alles weg. Wer zuerst 50 hat, gewinnt.',help:'Du darfst so oft würfeln, wie du willst, und die Augen zählen zu deinen Punkten dieser Runde. Wirfst du eine 1, verlierst du die Rundenpunkte und der andere ist dran. Mit „Sichern“ kommen die Rundenpunkte auf dein Konto, dann ist der andere dran. Wer zuerst 50 Punkte gesichert hat, gewinnt.',
 art:ART('#3a2a00','<rect x="90" y="40" width="80" height="80" rx="16" fill="#fff" transform="rotate(-10 130 80)"/><rect x="170" y="60" width="80" height="80" rx="16" fill="#ffd23f" transform="rotate(12 210 100)"/><g fill="#222"><circle cx="110" cy="60" r="7"/><circle cx="130" cy="80" r="7"/><circle cx="150" cy="100" r="7"/><circle cx="190" cy="80" r="6"/><circle cx="230" cy="120" r="6"/></g>')},
{init(g,r){tot=[0,0];pts=0;die=0;rnd=r},
 click(p){if(p.y>330&&p.y<386){if(p.x>30&&p.x<170)return{a:'r'};if(p.x>190&&p.x<330&&pts>0)return{a:'b'}}return null},
 apply(m,p){if(m.a==='r'){die=1+Math.floor(rnd()*6);SH.tone(300+die*60,.08,'square',.05);if(die===1){pts=0;return{next:1-p}}pts+=die;if(tot[p]+pts>=GOAL){tot[p]+=pts;pts=0;return{win:p,label:tot[0]+' : '+tot[1]+' Punkte'}}return{next:p}}
  tot[p]+=pts;pts=0;return{next:1-p}},
 paint(c,o){T(c,'Orange '+tot[0]+'  ·  Blau '+tot[1],180,104,22,'#fff');T(c,'Ziel: '+GOAL,180,126,14,'rgba(255,255,255,.6)');
  rr(c,130,150,100,100,20,'#fff');const dots={0:[],1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[die];for(const d of dots)circ(c,145+d[0]*35,165+d[1]*35,9,die===1?'#d22':'#222');if(!die)T(c,'?',180,222,60,'#999');
  T(c,'Runde: '+pts+' Punkte',180,290,22,'#ffd23f');
  rr(c,30,330,140,56,18,o.my?'#2fd27a':'#2f5f48');T(c,'Würfeln',100,367,24,'#fff');rr(c,190,330,140,56,18,o.my&&pts>0?'#ff9f1c':'#6a5530');T(c,'Sichern',260,367,24,'#fff')}})}

/* 7) Minenfeld-Duell (7x7, 9 Minen) */
{const N=7,CS=46,X0=19,Y0=96;let mine,open,sc,left;
const num=(r,c)=>{let k=0;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&inb(r+dr,c+dc,N,N)&&mine[r+dr][c+dc])k++;return k};
tg({id:'minen',name:'Minenfeld-Duell',color:'#7a8cff',h:490,
 desc:'Decke abwechselnd Felder auf. Sichere Felder bringen Punkte, Minen kosten welche. Wer am Ende vorn liegt, gewinnt.',help:'Tippe auf ein Feld. Ist es sicher, bekommst du 1 Punkt und eine Zahl verrät, wie viele Minen in den 8 Feldern ringsum liegen. Ist es eine Mine, verlierst du 2 Punkte. Es gibt 9 Minen. Wenn alle sicheren Felder offen sind, gewinnt, wer mehr Punkte hat.',
 art:ART('#1c2250','<g>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>'<rect x="'+(60+c*40)+'" y="'+(20+r*36)+'" width="36" height="32" rx="6" fill="'+((r*5+c)%7==3?'#ff4d6d':'#3a4390')+'"/>').join('')).join('')+'</g><text x="160" y="95" font-size="26" fill="#fff" text-anchor="middle">2</text>')},
{init(g,rnd){mine=Array.from({length:N},()=>Array(N).fill(false));let k=0;while(k<9){const r=Math.floor(rnd()*N),c=Math.floor(rnd()*N);if(!mine[r][c]){mine[r][c]=true;k++}}open=Array.from({length:N},()=>Array(N).fill(0));sc=[0,0];left=N*N-9},
 click(p){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);return inb(r,c,N,N)&&!open[r][c]?{r,c}:null},
 apply(m,p){open[m.r][m.c]=1;if(mine[m.r][m.c]){sc[p]-=2;SH.tone(150,.3,'sawtooth',.08)}else{sc[p]++;left--;SH.tone(660,.05,'sine',.05)}
  if(left===0){const lab=sc[0]+' : '+sc[1]+' Punkte';return sc[0]===sc[1]?{draw:1,label:lab}:{win:sc[0]>sc[1]?0:1,label:lab}}},
 paint(c,o){for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*CS,y=Y0+r*CS;if(!open[r][q]){rr(c,x+2,y+2,CS-4,CS-4,8,'#3a4390');continue}rr(c,x+2,y+2,CS-4,CS-4,8,mine[r][q]?'#7a1a2a':'#242850');
   if(mine[r][q]){circ(c,x+CS/2,y+CS/2,11,'#ff4d6d');c.strokeStyle='#ff4d6d';c.lineWidth=3;c.beginPath();c.moveTo(x+8,y+CS/2);c.lineTo(x+CS-8,y+CS/2);c.moveTo(x+CS/2,y+8);c.lineTo(x+CS/2,y+CS-8);c.stroke()}
   else{const k=num(r,q);if(k)T(c,String(k),x+CS/2,y+CS/2+9,26,['','#5aa8ff','#2fd27a','#ffd23f','#ff9f1c','#ff4d6d'][Math.min(k,5)])}}
  scoreLine(c,sc[0],sc[1],Y0+N*CS+32);T(c,'noch '+left+' sichere Felder',180,Y0+N*CS+54,13,'rgba(255,255,255,.55)')}})}
}
