/* Zu zweit, Etappe 5: Dartduell, Wortduell, Farbcode, Schokoladen-Duell, Murmelschnipsen, Curling-Funke (abwechselnd). */
{
const tg=SH.duo.turnGame,ART=SH.duo.ART,C=['#ff7a2f','#5aa8ff'];
const inb=(r,c,R,Cn)=>r>=0&&r<R&&c>=0&&c<Cn;
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
const T=(c,s,x,y,sz,col,al)=>{c.font='400 '+sz+'px "Lilita One",Nunito,sans-serif';c.textAlign=al||'center';c.fillStyle=col||'#fff';c.fillText(s,x,y)};
const now=()=>performance.now();
const BTN={x:115,y:446,w:130,h:44};
const inBtn=p=>p&&p.x>=BTN.x&&p.x<=BTN.x+BTN.w&&p.y>=BTN.y&&p.y<=BTN.y+BTN.h;
const drawBtn=(c,on,txt)=>{c.globalAlpha=on?1:.35;rr(c,BTN.x,BTN.y,BTN.w,BTN.h,22,'#ffd23f');T(c,txt,BTN.x+BTN.w/2,BTN.y+30,22,'#3a2a00');c.globalAlpha=1};
const clampV=(dx,dy,k,mx,mn)=>{let l=Math.sqrt(dx*dx+dy*dy);if(l<1){dx=0;dy=-1;l=1}let s=k;if(l*k>mx)s=mx/l;if(l*k<mn)s=mn/l;return{vx:Math.round(dx*s),vy:Math.round(dy*s)}};

/* 1) Dartduell */
{const CX=180,CY=215,R=135;let aim,darts,rnd;
const pts=r=>r<9?50:r<22?25:r<R?Math.max(1,10-Math.floor((r-22)/11.5)):0;
tg({id:'dart',name:'Dartduell',color:'#ff4d4d',h:500,
 desc:'Zielen wie im Pub: Jeder wirft 5 Pfeile abwechselnd. Wer mehr Punkte sammelt, gewinnt. Ganz ruhig zielen!',help:'Tippe auf die Scheibe (oder fahre mit der Maus darüber), um das Ziel zu wählen, dann „WERFEN!“. Dein Pfeil landet nicht ganz genau dort, ein kleiner Zitterer ist immer dabei. Die Mitte bringt 50 Punkte, weiter außen weniger. Jeder hat 5 Pfeile.',
 art:ART('#2a0f14','<circle cx="160" cy="90" r="70" fill="#222"/><circle cx="160" cy="90" r="56" fill="#e8dcc0"/><circle cx="160" cy="90" r="40" fill="#d33"/><circle cx="160" cy="90" r="24" fill="#e8dcc0"/><circle cx="160" cy="90" r="10" fill="#d33"/><path d="M200 50l-40 40" stroke="#5aa8ff" stroke-width="5"/>')},
{init(g,r){rnd=r;aim=null;darts=[[],[]]},
 click(p){if(inBtn(p)){if(!aim)return null;const m={x:aim.x,y:aim.y};aim=null;return m}if(Math.hypot(p.x-CX,p.y-CY)<R+20)aim={x:p.x,y:p.y};return null},
 apply(m,p){const a=rnd()*6.2832,rd=rnd()*26,x=m.x+Math.cos(a)*rd,y=m.y+Math.sin(a)*rd,r=Math.hypot(x-CX,y-CY),v=pts(r);darts[p].push({x,y,v});SH.tone(v>20?900:300,.1,'triangle',.07);
  if(darts[0].length>=5&&darts[1].length>=5){const a0=darts[0].reduce((s,d)=>s+d.v,0),a1=darts[1].reduce((s,d)=>s+d.v,0),lab=a0+' : '+a1+' Punkte';return a0===a1?{draw:1,label:lab}:{win:a0>a1?0:1,label:lab}}return{next:1-p}},
 paint(c,o){circ(c,CX,CY,R+8,'#1a1a1a');const cols=['#222','#e8dcc0','#222','#e8dcc0'];for(let i=0;i<10;i++){const r=R-i*11.5;if(r<22)break;circ(c,CX,CY,r,i%2?'#e8dcc0':(i%4?'#d33':'#2a8a4a'))}circ(c,CX,CY,22,'#2a8a4a');circ(c,CX,CY,9,'#d33');
  if(o.my&&o.hov&&Math.hypot(o.hov.x-CX,o.hov.y-CY)<R+20&&!inBtn(o.hov))aim={x:o.hov.x,y:o.hov.y};
  if(o.my&&aim){c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(aim.x,aim.y,26,0,7);c.moveTo(aim.x-34,aim.y);c.lineTo(aim.x+34,aim.y);c.moveTo(aim.x,aim.y-34);c.lineTo(aim.x,aim.y+34);c.stroke()}
  for(let p=0;p<2;p++)for(const d of darts[p]){circ(c,d.x,d.y,6,C[p]);circ(c,d.x,d.y,6,'#fff',2)}
  const s=p=>darts[p].reduce((a,d)=>a+d.v,0);T(c,'Orange '+s(0)+' ('+darts[0].length+'/5)',100,375,17,C[0]);T(c,'Blau '+s(1)+' ('+darts[1].length+'/5)',260,375,17,C[1]);
  const l=darts[0].concat(darts[1]).length?null:0;drawBtn(c,o.my&&!!aim,'WERFEN!')}})}

/* 2) Wortduell */
{const WORDS=['SCHOKOLADE','ELEFANT','FUSSBALL','RAUMSCHIFF','GEBURTSTAG','KROKODIL','TASCHENLAMPE','SCHMETTERLING','FAHRRAD','PIRATENSCHIFF','DINOSAURIER','HUBSCHRAUBER','ZAUBERER','WASSERMELONE','TRAMPOLIN','GITARRE','LEUCHTTURM','SCHNEEMANN','ABENTEUER','FREUNDSCHAFT','KAENGURU','SCHILDKROETE','MARMELADE','FEUERWEHR','KLETTERN','REGENBOGEN','COMPUTER','SPIELPLATZ','KUCHEN','TAUCHER','MONDLANDUNG','BERGSTEIGER','LABYRINTH','GESPENST','WUNDERKERZE','EICHHOERNCHEN','STAUBSAUGER','TASCHENGELD','HANDBALL','PANNENKUCHEN'];
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let w,used,sc,wrong;const LX=9,LY=290,LW=38,LH=44;
tg({id:'wort',name:'Wortduell',color:'#2fd2a0',h:450,
 desc:'Rate gemeinsam ein geheimes Wort, aber jeder sammelt seine eigenen Punkte. Wer mehr Buchstaben richtig getippt hat, gewinnt.',help:'Ein Wort ist versteckt. Tippe abwechselnd Buchstaben. Kommt der Buchstabe vor, bekommst du für jedes Vorkommen einen Punkt und darfst nochmal. Sonst ist der andere dran. Nach 8 falschen Buchstaben ist das Wort nicht erraten (unentschieden). Wenn das Wort komplett ist, gewinnt, wer mehr Punkte hat.',
 art:ART('#0b3a30','<g fill="#fff" font-size="34" font-family="sans-serif" font-weight="700" text-anchor="middle"><text x="80" y="100">W</text><text x="125" y="100">O</text><text x="170" y="100">R</text><text x="215" y="100">T</text></g><path d="M60 112h40M105 112h40M150 112h40M195 112h40" stroke="#2fd2a0" stroke-width="4"/>')},
{init(g,rnd){w=WORDS[Math.floor(rnd()*WORDS.length)];used={};sc=[0,0];wrong=0},
 click(p){const c=Math.floor((p.x-LX)/LW),r=Math.floor((p.y-LY)/LH);if(r<0||r>2||c<0||c>8)return null;const i=r*9+c;if(i>=26)return null;const l=AB[i];return used[l]?null:{l}},
 apply(m,p){used[m.l]=p+1;const k=w.split(m.l).length-1;if(!k){wrong++;SH.tone(180,.15,'sawtooth',.06);if(wrong>=8)return{draw:1,label:'Das Wort war '+w};return{next:1-p}}sc[p]+=k;SH.tone(700,.08,'sine',.06);
  if([...w].every(ch=>used[ch])){const lab=sc[0]+' : '+sc[1]+' Punkte ('+w+')';return sc[0]===sc[1]?{draw:1,label:lab}:{win:sc[0]>sc[1]?0:1,label:lab}}return{next:p}},
 paint(c,o){const sp=Math.min(30,330/w.length);[...w].forEach((ch,i)=>{const x=180-(w.length*sp)/2+i*sp+sp/2;c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;c.beginPath();c.moveTo(x-sp*.4,160);c.lineTo(x+sp*.4,160);c.stroke();if(used[ch])T(c,ch,x,152,Math.min(30,sp+2),C[used[ch]-1])});
  T(c,'Orange '+sc[0]+'  ·  Blau '+sc[1],180,205,20,'#fff');T(c,'Falsch: '+wrong+'/8',180,232,16,wrong>5?'#ff4d6d':'rgba(255,255,255,.7)');
  for(let i=0;i<26;i++){const x=LX+(i%9)*LW,y=LY+Math.floor(i/9)*LH;rr(c,x+2,y+2,LW-4,LH-4,8,used[AB[i]]?'rgba(255,255,255,.07)':o.my?'#3a4390':'#2c3060');T(c,AB[i],x+LW/2,y+LH/2+9,24,used[AB[i]]?C[used[AB[i]]-1]:'#fff')}}})}

/* 3) Farbcode */
{const COL=['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff','#ff9f1c'];let secret,rows,cur;
const fb=(g)=>{let b=0,wh=0;const sa=secret.slice(),ga=g.slice();for(let i=0;i<4;i++)if(ga[i]===sa[i]){b++;ga[i]=sa[i]=-1}for(let i=0;i<4;i++)if(ga[i]>=0){const j=sa.indexOf(ga[i]);if(j>=0){wh++;sa[j]=-1}}return[b,wh]};
tg({id:'farbcode',name:'Farbcode',color:'#b46bff',h:520,
 desc:'Knackt zusammen denselben Geheimcode, aber nur einer kann ihn zuerst knacken! Logik und Köpfchen.',help:'Der Geheimcode besteht aus 4 Farben (Farben können doppelt vorkommen). Tippe unten Farben an, um deinen Tipp zu legen (auf eine gelegte Farbe tippen löscht sie), dann „RATEN!“. Schwarzer Punkt: richtige Farbe am richtigen Platz. Weißer Punkt: Farbe kommt vor, aber an anderer Stelle. Beide sehen alle Tipps. Wer den Code zuerst knackt, gewinnt (nach 10 Tipps unentschieden).',
 art:ART('#1d1040',[0,1,2].map(r=>[0,1,2,3].map(c=>'<circle cx="'+(100+c*40)+'" cy="'+(40+r*45)+'" r="14" fill="'+['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff','#ff9f1c'][(r*3+c*2)%6]+'"/>').join('')).join(''))},
{init(g,rnd){secret=[0,0,0,0].map(()=>Math.floor(rnd()*6));rows=[];cur=[-1,-1,-1,-1]},
 click(p){if(p.y>448&&p.y<496&&p.x>115&&p.x<245){if(cur.every(x=>x>=0)){const m={g:cur.slice()};cur=[-1,-1,-1,-1];return m}return null}
  if(p.y>376&&p.y<412){const i=Math.floor((p.x-60)/60);if(i>=0&&i<4)cur[i]=-1;return null}
  if(p.y>414&&p.y<448){const i=Math.floor((p.x-15)/55);if(i>=0&&i<6){const e=cur.indexOf(-1);if(e>=0)cur[e]=i}}return null},
 apply(m,p){const f=fb(m.g);rows.push({p,g:m.g,b:f[0],w:f[1]});SH.tone(500+f[0]*100,.1,'triangle',.06);if(f[0]===4)return{win:p,label:'Code geknackt in '+rows.length+' Tipps'};if(rows.length>=10)return{draw:1,label:'Code war nicht zu knacken'}},
 paint(c,o){T(c,'Tipps: '+rows.length+'/10',180,92,15,'rgba(255,255,255,.6)');
  for(let i=0;i<10;i++){const y=112+i*26,r=rows[i];rr(c,24,y-12,312,24,8,'rgba(255,255,255,.06)');if(!r)continue;circ(c,36,y,6,C[r.p]);r.g.forEach((q,k)=>circ(c,80+k*34,y,10,COL[q]));for(let k=0;k<4;k++){const px=240+(k%2)*16,py=y-6+Math.floor(k/2)*12;circ(c,px,py,5,k<r.b?'#111':k<r.b+r.w?'#fff':'rgba(255,255,255,.15)');if(k<r.b)circ(c,px,py,5,'#fff',1)}}
  if(o.my){cur.forEach((q,k)=>{circ(c,90+k*60,394,15,q<0?'rgba(255,255,255,.12)':COL[q])});COL.forEach((q,k)=>circ(c,42+k*55,432,16,q));c.globalAlpha=cur.every(x=>x>=0)?1:.35;rr(c,115,448,130,44,22,'#ffd23f');T(c,'RATEN!',180,478,22,'#3a2a00');c.globalAlpha=1}
  else T(c,'Der Gegner überlegt …',180,440,17,'rgba(255,255,255,.6)')}})}

/* 4) Schokoladen-Duell (Chomp) */
{const NR=5,NC=6,CS=48,X0=36,Y0=106;let b;
tg({id:'choco',name:'Schokoladen-Duell',color:'#a8643a',h:420,
 desc:'Knabbere abwechselnd Stücke von der Tafel. Wer das vergiftete Eckstück essen muss, verliert!',help:'Tippe auf ein Stück: Es wird mit allen Stücken rechts und unterhalb davon abgebissen. Das Stück oben links (mit dem Totenkopf) ist vergiftet. Wer es nehmen muss, hat verloren. Lass dem Gegner nur das Giftstück übrig!',
 art:ART('#2a1608','<g>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>(r<2&&c>3)||(r>2&&c>2)?'':'<rect x="'+(70+c*36)+'" y="'+(20+r*34)+'" width="32" height="30" rx="5" fill="#8b4a22"/>').join('')).join('')+'</g><text x="86" y="45" font-size="22" text-anchor="middle">☠</text>')},
{init(){b=Array.from({length:NR},()=>Array(NC).fill(1))},
 click(p){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);return inb(r,c,NR,NC)&&b[r][c]?{r,c}:null},
 apply(m,p){if(m.r===0&&m.c===0)return{win:1-p,label:'Das Giftstück gegessen'};for(let r=m.r;r<NR;r++)for(let c=m.c;c<NC;c++)b[r][c]=0;SH.tone(300,.08,'square',.05)},
 paint(c,o){const hv=o.my&&o.hov?[Math.floor((o.hov.y-Y0)/CS),Math.floor((o.hov.x-X0)/CS)]:null;
  for(let r=0;r<NR;r++)for(let q=0;q<NC;q++){if(!b[r][q])continue;const x=X0+q*CS,y=Y0+r*CS,hl=hv&&hv[0]<=r&&hv[1]<=q&&inb(hv[0],hv[1],NR,NC)&&b[hv[0]][hv[1]];rr(c,x+2,y+2,CS-4,CS-4,7,hl?'#c27a44':'#8b4a22');rr(c,x+8,y+8,CS-16,CS-16,5,hl?'#d28a54':'#9d5a2d');if(!r&&!q)T(c,'☠',x+CS/2,y+CS/2+9,28,'#8f8')}
  T(c,'Das Stück ☠ ist vergiftet',180,Y0+NR*CS+36,15,'rgba(255,255,255,.7)')}})}

/* Gemeinsame Physik für Murmel und Curling */
function sim(ps,o){const frames=[];const dt=1/120;for(let s=0;s<1500;s++){let mv=false;
  for(const p of ps)if(p.alive){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=o.fr;p.vy*=o.fr;if(p.vx*p.vx+p.vy*p.vy<16){p.vx=p.vy=0}else mv=true}
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const a=ps[i],b=ps[j];if(!a.alive||!b.alive)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy,R2=4*o.r*o.r;if(d2<R2&&d2>.001){const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(2*o.r-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const j2=-(1+.92)*rv/2;a.vx-=j2*nx;a.vy-=j2*ny;b.vx+=j2*nx;b.vy+=j2*ny}}}
  for(const p of ps)if(p.alive&&o.out(p))p.alive=false;
  if(s%4===0)frames.push(ps.map(p=>p.alive?[p.x,p.y]:null));if(!mv)break}
  frames.push(ps.map(p=>p.alive?[p.x,p.y]:null));return frames}

/* 5) Murmelschnipsen */
{const CX=180,CY=262,AR=165,PR=16;let ps,sel,aim,an;
const start=()=>{ps=[];[[110,404,0],[180,424,0],[250,404,0],[110,120,1],[180,100,1],[250,120,1]].forEach(a=>ps.push({x:a[0],y:a[1],vx:0,vy:0,o:a[2],alive:true}));sel=-1;aim=null;an=null};
tg({id:'murmel',name:'Murmelschnipsen',color:'#4dd6ff',h:500,
 desc:'Schnipse deine drei Murmeln gegen die des Gegners und stoße sie von der runden Platte. Wer zuletzt noch eine hat, gewinnt.',help:'Tippe eine eigene Murmel an. Dann zeigst du (Finger oder Maus), wohin sie rollen soll, je weiter weg von der Murmel, desto stärker. Dann „SCHNIPS!“. Alle Murmeln rollen und stoßen sich. Wer von der Platte fällt, ist raus.',
 art:ART('#082a3a','<circle cx="160" cy="90" r="76" fill="#14506e" stroke="#fff" stroke-opacity=".4" stroke-width="4"/><circle cx="130" cy="100" r="16" fill="#ff7a2f"/><circle cx="170" cy="75" r="16" fill="#5aa8ff"/><circle cx="195" cy="110" r="16" fill="#5aa8ff"/><path d="M130 100L150 85" stroke="#fff" stroke-dasharray="4 4" stroke-width="3"/>')},
{init(){start()},
 click(p,me){if(inBtn(p)){if(sel<0||!aim)return null;const v=clampV(aim.dx,aim.dy,3.2,520,120),m={i:sel,vx:v.vx,vy:v.vy};sel=-1;aim=null;return m}
  for(let i=0;i<6;i++)if(ps[i].alive&&ps[i].o===me&&Math.hypot(p.x-ps[i].x,p.y-ps[i].y)<26){sel=i;aim=null;return null}
  if(sel>=0&&p.y>80&&p.y<BTN.y)aim={dx:p.x-ps[sel].x,dy:p.y-ps[sel].y};return null},
 apply(m,p){ps[m.i].vx=m.vx;ps[m.i].vy=m.vy;const fr=sim(ps,{fr:.985,r:PR,out:q=>Math.hypot(q.x-CX,q.y-CY)>AR+4});an={fr,t0:now()};const alive=o=>ps.some(q=>q.alive&&q.o===o),a0=alive(0),a1=alive(1);
  if(!a0&&!a1)return{draw:1};if(!a1)return{win:0,label:'Platte freigeräumt'};if(!a0)return{win:1,label:'Platte freigeräumt'};return{next:1-p,delay:Math.max(500,an.fr.length*33+300)}},
 paint(c,o){const t=now();circ(c,CX,CY,AR+10,'#0a1c28');circ(c,CX,CY,AR,'#14506e');circ(c,CX,CY,AR,'rgba(255,255,255,.4)',4);
  const mv=an&&t-an.t0<an.fr.length*33;const fi=mv?Math.min(an.fr.length-1,Math.floor((t-an.t0)/33)):-1;
  if(o.my&&sel>=0&&o.hov&&o.hov.y>80&&!inBtn(o.hov)&&!mv)aim={dx:o.hov.x-ps[sel].x,dy:o.hov.y-ps[sel].y};
  ps.forEach((q,i)=>{let pos=q.alive?[q.x,q.y]:null;if(mv){pos=an.fr[fi][i];if(!pos&&q.alive)pos=[q.x,q.y]}if(!pos)return;circ(c,pos[0],pos[1],PR,C[q.o]);circ(c,pos[0],pos[1],PR,'#fff',2.5);circ(c,pos[0]-5,pos[1]-5,4,'rgba(255,255,255,.6)');if(i===sel&&o.my)circ(c,pos[0],pos[1],PR+5,'#ffd23f',3)});
  if(o.my&&sel>=0&&aim&&!mv){const v=clampV(aim.dx,aim.dy,3.2,520,120),l=Math.sqrt(v.vx*v.vx+v.vy*v.vy);for(let k=1;k<=7;k++)circ(c,ps[sel].x+v.vx/l*k*(l/9+8),ps[sel].y+v.vy/l*k*(l/9+8),2.5,'rgba(255,255,255,.8)')}
  T(c,o.my?(sel<0?'1. Murmel antippen':'2. Richtung zeigen, dann SCHNIPS'):'',180,86,14,'rgba(255,255,255,.7)');drawBtn(c,o.my&&sel>=0&&!!aim,'SCHNIPS!')}})}

/* 6) Curling-Funke */
{const HX=180,HY=150,SX=180,SY=448,SR=15;let ps,aim,an,n;
tg({id:'curling',name:'Curling-Funke',color:'#9ad8ff',h:500,
 desc:'Schiebe Steine auf dem Eis in die Zielscheibe. Wer am Ende die nächsten Steine zur Mitte hat, punktet.',help:'Zeige (Finger oder Maus), wohin der Stein gleiten soll, je weiter weg, desto kräftiger. Dann „SCHIEBEN!“. Jeder hat 3 Steine. Du kannst fremde Steine wegstoßen. Danach zählt, wer die Steine am nächsten zur Mitte der Zielscheibe hat.',
 art:ART('#0e2b44','<circle cx="160" cy="70" r="62" fill="#2b6fd0"/><circle cx="160" cy="70" r="42" fill="#fff"/><circle cx="160" cy="70" r="22" fill="#d33"/><circle cx="160" cy="70" r="6" fill="#fff"/><circle cx="190" cy="110" r="16" fill="#ff7a2f"/><circle cx="140" cy="140" r="16" fill="#5aa8ff"/>')},
{init(){ps=[];aim=null;an=null;n=0},
 click(p){if(inBtn(p)){if(!aim)return null;const v=clampV(aim.dx,aim.dy,1.8,380,150);aim=null;return v}if(p.y>60&&p.y<BTN.y)aim={dx:p.x-SX,dy:p.y-SY};return null},
 apply(m,p){ps.push({x:SX,y:SY,vx:m.vx,vy:m.vy,o:p,alive:true});n++;const fr=sim(ps,{fr:.992,r:SR,out:q=>q.y<44||q.x<20||q.x>340||q.y>SY+30&&q.vy>0});an={fr,t0:now()};
  if(n>=6){const d=q=>Math.hypot(q.x-HX,q.y-HY),best=[1e9,1e9];for(const q of ps)if(q.alive&&d(q)<70)best[q.o]=Math.min(best[q.o],d(q));const w=best[0]<best[1]?0:best[1]<best[0]?1:-1;if(w<0)return{draw:1,label:'Keiner in der Zielscheibe'};let pt=0;for(const q of ps)if(q.alive&&q.o===w&&d(q)<70&&d(q)<best[1-w])pt++;return{win:w,label:pt+' Stein(e) näher an der Mitte'}}
  return{next:1-p,delay:Math.max(500,an.fr.length*33+300)}},
 paint(c,o){const t=now();rr(c,16,48,328,420,14,'#cfe9f7');circ(c,HX,HY,70,'#2b6fd0');circ(c,HX,HY,46,'#fff');circ(c,HX,HY,24,'#d33');circ(c,HX,HY,7,'#fff');c.strokeStyle='rgba(0,0,0,.2)';c.lineWidth=2;c.beginPath();c.moveTo(16,HY);c.lineTo(344,HY);c.moveTo(HX,48);c.lineTo(HX,468);c.stroke();
  const mv=an&&t-an.t0<an.fr.length*33;const fi=mv?Math.min(an.fr.length-1,Math.floor((t-an.t0)/33)):-1;
  if(o.my&&o.hov&&o.hov.y>60&&!inBtn(o.hov)&&!mv)aim={dx:o.hov.x-SX,dy:o.hov.y-SY};
  ps.forEach((q,i)=>{let pos=q.alive?[q.x,q.y]:null;if(mv){pos=an.fr[fi][i]||null}if(!pos)return;circ(c,pos[0],pos[1],SR,C[q.o]);circ(c,pos[0],pos[1],SR,'#fff',3);circ(c,pos[0],pos[1],5,'rgba(255,255,255,.7)')});
  if(o.my&&aim&&!mv){const v=clampV(aim.dx,aim.dy,1.8,380,150),l=Math.sqrt(v.vx*v.vx+v.vy*v.vy);for(let k=1;k<=8;k++)circ(c,SX+v.vx/l*k*(l/8+10),SY+v.vy/l*k*(l/8+10),2.5,'rgba(0,0,0,.5)')}
  if(!mv&&n<6)circ(c,SX,SY,SR,'rgba(0,0,0,.15)');
  T(c,'Steine übrig  Orange '+(3-ps.filter(q=>q.o===0).length)+' · Blau '+(3-ps.filter(q=>q.o===1).length),180,BTN.y-10,13,'#1b3a52');drawBtn(c,o.my&&!!aim,'SCHIEBEN!')}})}
}
