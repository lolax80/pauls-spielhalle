/* Zu zweit, Etappe 2: Funkenflotte, Streichholz-Duell, Inselflucht, Kanonenduell, Minigolf-Duell (abwechselnd, ohne Dauertippen). */
{
const tg=SH.duo.turnGame,ART=SH.duo.ART,C=['#ff7a2f','#5aa8ff'];
const inb=(r,c,R,Cn)=>r>=0&&r<R&&c>=0&&c<Cn;
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
const T=(c,s,x,y,sz,col,al)=>{c.font='400 '+sz+'px "Lilita One",Nunito,sans-serif';c.textAlign=al||'center';c.fillStyle=col||'#fff';c.fillText(s,x,y)};
const now=()=>performance.now();

/* 1) Funkenflotte (Schiffe versenken, 8x8) */
{const N=8,SH0=[4,3,3,2];let fl,shots,sunk;
function place(rnd){const g=Array(N*N).fill(-1),ships=[];SH0.forEach((len,id)=>{for(let k=0;k<500;k++){const h=rnd()<.5,r=Math.floor(rnd()*(h?N:N-len+1)),c=Math.floor(rnd()*(h?N-len+1:N)),cells=[];let ok=true;for(let i=0;i<len;i++){const rr_=r+(h?0:i),cc=c+(h?i:0);if(g[rr_*N+cc]>=0){ok=false;break}cells.push(rr_*N+cc)}if(ok){cells.forEach(i=>g[i]=id);ships.push(cells);break}}});return{g,ships}}
const alive=(p)=>fl[p].ships.filter(s=>!s.every(i=>shots[1-p][i]===2)).length;
tg({id:'flotte',name:'Funkenflotte',color:'#2f9fd2',h:560,
 desc:'Schiffe versenken: Rate, wo die Flotte des Gegners liegt. Ein Treffer gibt dir einen Extra-Schuss.',help:'Tippe oben auf ein Feld im gegnerischen Meer, um zu schießen. Treffer sind orange, Fehlschüsse sind Punkte. Nach einem Treffer darfst du nochmal schießen. Unten siehst du deine eigene Flotte. Wer alle Schiffe des Gegners versenkt, gewinnt.',
 art:ART('#0a2a4a','<path d="M0 120q40-20 80 0t80 0 80 0 80 0v60H0z" fill="#1d6fb8"/><path d="M90 100l20-40h100l20 40z" fill="#cfd8e3"/><rect x="150" y="40" width="10" height="30" fill="#ff7a2f"/><circle cx="240" cy="130" r="10" fill="#ff4d2f"/>')},
{init(g,rnd){fl=[place(rnd),place(rnd)];shots=[Array(N*N).fill(0),Array(N*N).fill(0)]},
 click(p,me){const c=Math.floor((p.x-44)/34),r=Math.floor((p.y-96)/34);const i=r*N+c;return inb(r,c,N,N)&&shots[me][i]===0?{i}:null},
 apply(m,p){const e=fl[1-p];if(e.g[m.i]>=0){shots[p][m.i]=2;if(alive(1-p)===0)return{win:p,label:'Alle Schiffe versenkt'};SH.tone(300,.1,'sawtooth',.06);return{next:p}}shots[p][m.i]=1;SH.tone(700,.05,'sine',.05);return{next:1-p}},
 paint(c,o){const me=o.mine;rr(c,40,92,N*34+8,N*34+8,10,'#0f4c81');
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const i=r*N+q,x=44+q*34,y=96+r*34;rr(c,x+1,y+1,32,32,5,'#1d6fb8');const s=shots[me][i];
   if(s===1)circ(c,x+17,y+17,4,'rgba(255,255,255,.7)');if(s===2){const sk=fl[1-me].ships[fl[1-me].g[i]].every(k=>shots[me][k]===2);circ(c,x+17,y+17,12,sk?'#a8201a':'#ff7a2f')}
   else if(o.my&&o.hov&&Math.floor((o.hov.x-44)/34)===q&&Math.floor((o.hov.y-96)/34)===r&&s===0)rr(c,x+1,y+1,32,32,5,'rgba(255,255,255,.3)')}
  T(c,'Gegnerisches Meer · noch '+alive(1-me)+' Schiffe',180,84,13,'rgba(255,255,255,.7)');
  const X0=108,Y0=392,S=18;rr(c,X0-3,Y0-3,N*S+6,N*S+6,6,'#0f4c81');
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const i=r*N+q,x=X0+q*S,y=Y0+r*S;rr(c,x+.5,y+.5,S-1,S-1,3,fl[me].g[i]>=0?'#9fb3c8':'#1d6fb8');const s=shots[1-me][i];if(s===1)circ(c,x+S/2,y+S/2,2.5,'rgba(255,255,255,.7)');if(s===2)circ(c,x+S/2,y+S/2,6,'#ff4d2f')}
  T(c,'Deine Flotte · noch '+alive(me)+' Schiffe',180,Y0+N*S+22,13,'rgba(255,255,255,.7)')}})}

/* 2) Streichholz-Duell (Nim, wer das letzte nimmt, verliert) */
{let cnt;const R=[1,3,5,7],hit=(p)=>{const r=Math.floor((p.y-98)/76),k=Math.floor((p.x-(180-cnt0(r)*18))/36);return[r,k]};const cnt0=r=>R[r]||0;
tg({id:'nim',name:'Streichholz-Duell',color:'#ff9f1c',h:480,
 desc:'Nimm Hölzchen aus einer Reihe weg. Wer das allerletzte nehmen muss, verliert. Hier hilft Denken!',help:'Tippe auf ein Hölzchen: Es verschwindet zusammen mit allen Hölzchen rechts daneben in derselben Reihe. Du musst immer mindestens eins nehmen. Wer das letzte Hölzchen nehmen muss, verliert. Überlege, wie du dem Gegner das letzte zuschiebst!',
 art:ART('#2a1d0e','<g stroke-linecap="round">'+[0,1,2].map(r=>[0,1,2,3].slice(0,3+r-1).map(i=>'<rect x="'+(100+i*30-r*10)+'" y="'+(40+r*38)+'" width="14" height="32" rx="4" fill="#f4d58d"/><circle cx="'+(107+i*30-r*10)+'" cy="'+(40+r*38)+'" r="8" fill="#ff4d2f"/>').join('')).join('')+'</g>')},
{init(){cnt=R.slice()},
 click(p){const r=Math.floor((p.y-96)/76);if(r<0||r>=4)return null;const x0=180-R[r]*18+(R[r]-cnt[r])*0,k=Math.floor((p.x-(180-R[r]*18))/36);return k>=0&&k<cnt[r]?{r,k}:null},
 apply(m,p){cnt[m.r]=m.k;if(cnt.every(x=>x===0))return{win:1-p,label:'Das letzte Hölzchen war nicht gut'}},
 paint(c,o){const hv=o.my&&o.hov?[Math.floor((o.hov.y-96)/76),Math.floor((o.hov.x-(180-R[Math.max(0,Math.min(3,Math.floor((o.hov.y-96)/76)))]*18))/36)]:null;
  for(let r=0;r<4;r++)for(let k=0;k<R[r];k++){const x=180-R[r]*18+k*36+7,y=104+r*76;if(k>=cnt[r]){rr(c,x+4,y+8,6,44,3,'rgba(255,255,255,.08)');continue}
   const hl=hv&&hv[0]===r&&k>=hv[1];c.globalAlpha=hl?.45:1;rr(c,x,y+14,16,52,5,'#f4d58d');circ(c,x+8,y+12,10,hl?'#ffd23f':'#ff4d2f');c.globalAlpha=1}
  T(c,'Wer das letzte Hölzchen nimmt, verliert',180,H0(c)-18,15,'rgba(255,255,255,.6)')}});
function H0(c){return 470}}

/* 3) Inselflucht (Isolation) */
{const N=7,CS=46,X0=19,Y0=96;let gone,pos,ph;
const free=(r,c)=>inb(r,c,N,N)&&!gone[r*N+c]&&!(pos[0].r===r&&pos[0].c===c)&&!(pos[1].r===r&&pos[1].c===c);
const moves=p=>{const o=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&free(pos[p].r+dr,pos[p].c+dc))o.push([pos[p].r+dr,pos[p].c+dc]);return o};
tg({id:'insel',name:'Inselflucht',color:'#1fc8a5',h:490,
 desc:'Zwei Figuren auf einer Insel, die langsam im Meer versinkt. Wer nicht mehr ziehen kann, verliert.',help:'Jeder Zug hat zwei Teile: Erst ziehst du deine Figur ein Feld weiter (auch schräg). Dann tippst du auf ein freies Feld, das versinkt. Wer nicht mehr ziehen kann, verliert. Schneide den Gegner ab!',
 art:ART('#0c3550','<g>'+[0,1,2,3].map(i=>[0,1,2,3].map(j=>(i+j)%5==0?'':'<rect x="'+(75+i*44)+'" y="'+(10+j*40)+'" width="40" height="36" rx="8" fill="#2f8f7a"/>').join('')).join('')+'<circle cx="95" cy="30" r="12" fill="#5aa8ff"/><circle cx="215" cy="130" r="12" fill="#ff7a2f"/></g>')},
{init(){gone=Array(N*N).fill(false);pos=[{r:6,c:3},{r:0,c:3}];ph='m'},
 click(p,me){const c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);if(!inb(r,c,N,N))return null;if(ph==='m')return moves(me).some(m=>m[0]===r&&m[1]===c)?{t:'m',r,c}:null;return free(r,c)?{t:'x',r,c}:null},
 apply(m,p){if(m.t==='m'){pos[p]={r:m.r,c:m.c};ph='x';return{next:p}}gone[m.r*N+m.c]=true;ph='m';if(!moves(1-p).length)return{win:p,label:'Gegner sitzt fest'};return{next:1-p}},
 paint(c,o){for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*CS,y=Y0+r*CS;if(gone[r*N+q]){rr(c,x+3,y+3,CS-6,CS-6,8,'rgba(255,255,255,.05)');continue}rr(c,x+2,y+2,CS-4,CS-4,9,'#2f8f7a')}
  if(o.my)for(let r=0;r<N;r++)for(let q=0;q<N;q++){const ok=ph==='m'?moves(o.mine).some(m=>m[0]===r&&m[1]===q):free(r,q);if(ok){const x=X0+q*CS,y=Y0+r*CS;c.globalAlpha=.5;rr(c,x+2,y+2,CS-4,CS-4,9,ph==='m'?'#ffd23f':'#ff4d6d');c.globalAlpha=1}}
  for(let p=0;p<2;p++){circ(c,X0+pos[p].c*CS+CS/2,Y0+pos[p].r*CS+CS/2,15,C[p]);circ(c,X0+pos[p].c*CS+CS/2,Y0+pos[p].r*CS+CS/2,15,'#fff',3)}
  T(c,o.my?(ph==='m'?'1. Ziehe deine Figur (gelbe Felder)':'2. Tippe auf ein Feld, das versinken soll'):'',180,Y0+N*CS+34,16,'rgba(255,255,255,.8)')}})}

/* Gemeinsam für Zielen: Ziehen/Zeigen setzt die Richtung, „Feuer“ schießt. */
const BTN={x:125,y:442,w:110,h:44};
const inBtn=p=>p&&p.x>=BTN.x&&p.x<=BTN.x+BTN.w&&p.y>=BTN.y&&p.y<=BTN.y+BTN.h;
function drawBtn(c,on,txt){c.globalAlpha=on?1:.35;rr(c,BTN.x,BTN.y,BTN.w,BTN.h,22,'#ffd23f');T(c,txt,BTN.x+BTN.w/2,BTN.y+30,22,'#3a2a00');c.globalAlpha=1}
const clampV=(dx,dy,k,mx,mn)=>{let l=Math.sqrt(dx*dx+dy*dy);if(l<1){dx=1;dy=-1;l=1.414}let s=k;if(l*k>mx)s=mx/l;if(l*k<mn)s=mn/l;return{vx:Math.round(dx*s),vy:Math.round(dy*s)}};

/* 4) Kanonenduell */
{const W=360,GY0=96;let gy,hp,wind,rnd0,shot,aim,boom;const CX=[36,324],tri=u=>Math.abs(((u%2)+2)%2-1)*2-1;
const cy=p=>gy[CX[p]];
tg({id:'kanone',name:'Kanonenduell',color:'#e0582f',h:495,
 desc:'Zwei Kanonen auf Hügeln. Zeige, wohin du schießen willst, achte auf den Wind und triff den Gegner.',help:'Berühre das Spielfeld oder fahre mit der Maus: Die gestrichelte Linie zeigt, wie der Schuss fliegt. Je weiter weg dein Finger von deiner Kanone ist, desto kräftiger der Schuss. Dann auf „FEUER!“ tippen. Der Wind schiebt die Kugel. Jeder Treffer macht ein Loch in den Boden. Wer vier Treffer einsteckt, verliert.',
 art:ART('#16324a','<path d="M0 140q60-50 120-10t100-20 100 30v40H0z" fill="#4c8c3a"/><circle cx="60" cy="110" r="16" fill="#333"/><path d="M60 110l36-26" stroke="#333" stroke-width="12" stroke-linecap="round"/><path d="M110 84q50-50 100 20" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" fill="none"/>')},
{init(g,rnd){rnd0=rnd;const a=rnd()*2,b=rnd()*2;gy=[];for(let x=0;x<=W;x++){let v=300-34*tri(x/95+a)-20*tri(x/41+b);gy[x]=Math.max(230,Math.min(380,v))}
  for(const p of[0,1])for(let x=CX[p]-16;x<=CX[p]+16;x++)gy[x]=gy[CX[p]];hp=[4,4];wind=Math.round((rnd()-.5)*140);shot=null;aim=null;boom=null},
 click(p,me){if(inBtn(p)){if(!aim)return null;const v=clampV(aim.dx,aim.dy,2.2,440,120);aim=null;return v}if(p.y>GY0&&p.y<BTN.y){aim={dx:p.x-CX[me],dy:p.y-(cy(me)-14)}}return null},
 apply(m,p){let x=CX[p]+(p?-1:1)*0,y=cy(p)-14,vx=m.vx,vy=m.vy;x=CX[p];const tr=[[x,y]],e=1-p;let hitp=null,ex=null,ey=null;
  for(let i=1;i<1200;i++){vx+=wind*(1/90);vy+=400*(1/90);x+=vx*(1/90);y+=vy*(1/90);if(i%2===0)tr.push([x,y]);
   if(x<0||x>W||y>500){ex=null;break}
   if(i>8&&((x-CX[e])*(x-CX[e])+(y-(cy(e)-8))*(y-(cy(e)-8))<18*18||(x-CX[p])*(x-CX[p])+(y-(cy(p)-8))*(y-(cy(p)-8))<14*14&&i>30)){ex=x;ey=y;break}
   const gx=Math.floor(x);if(gx>=0&&gx<=W&&y>=gy[gx]){ex=x;ey=y;break}}
  const dur=Math.max(600,tr.length*2/90*1000)+500;shot={tr,t0:now(),dur:dur-500};boom=null;
  if(ex!=null){boom={x:ex,y:ey,t0:now()+shot.dur};for(let q=0;q<2;q++){const d=Math.sqrt((ex-CX[q])*(ex-CX[q])+(ey-(cy(q)-6))*(ey-(cy(q)-6)));if(d<16)hp[q]-=2;else if(d<38)hp[q]-=1}
   for(let gx=Math.max(0,Math.floor(ex-30));gx<=Math.min(W,Math.ceil(ex+30));gx++){const dx=gx-ex,h=900-dx*dx;if(h>0){const low=ey+Math.sqrt(h);if(low>gy[gx])gy[gx]=Math.min(low,470)}}}
  wind=Math.round((rnd0()-.5)*140);
  if(hp[e]<=0&&hp[p]<=0)return{draw:1,label:'Beide getroffen'};if(hp[e]<=0)return{win:p,label:'Volltreffer'};if(hp[p]<=0)return{win:e,label:'Selbst getroffen'};
  return{next:e,delay:dur}},
 paint(c,o){const me=o.mine,t=now();const sky=c.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#1c2d6b');sky.addColorStop(1,'#e0795a');c.fillStyle=sky;c.fillRect(0,GY0-14,W,520);
  c.fillStyle='#4c8c3a';c.beginPath();c.moveTo(0,520);for(let x=0;x<=W;x++)c.lineTo(x,gy[x]);c.lineTo(W,520);c.fill();c.fillStyle='#6b4a2e';c.beginPath();c.moveTo(0,520);for(let x=0;x<=W;x++)c.lineTo(x,gy[x]+10);c.lineTo(W,520);c.fill();
  if(o.my&&o.hov&&!inBtn(o.hov)&&o.hov.y>GY0&&o.hov.y<BTN.y)aim={dx:o.hov.x-CX[me],dy:o.hov.y-(cy(me)-14)};
  const sh=shot&&t-shot.t0<shot.dur;
  for(let p=0;p<2;p++){const x=CX[p],y=cy(p);let ax=p?-1:1,ay=-.5;if(p===me&&aim&&o.my){const l=Math.sqrt(aim.dx*aim.dx+aim.dy*aim.dy)||1;ax=aim.dx/l;ay=aim.dy/l}else if(p!==me){ax=p?-1:1}
   c.strokeStyle='#222';c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(x,y-14);c.lineTo(x+ax*22,y-14+ay*22);c.stroke();circ(c,x,y-9,12,C[p]);circ(c,x,y-9,12,'#fff',2);
   for(let h=0;h<4;h++)T(c,h<hp[p]?'♥':'♡',x-24+h*16,y+24,15,h<hp[p]?'#ff4d6d':'rgba(255,255,255,.4)','left')}
  if(o.my&&aim&&!sh){const v=clampV(aim.dx,aim.dy,2.2,440,120);let x=CX[me],y=cy(me)-14,vx=v.vx,vy=v.vy;c.fillStyle='rgba(255,255,255,.8)';for(let i=1;i<=70;i++){vx+=wind/90;vy+=400/90;x+=vx/90;y+=vy/90;if(i%4===0&&y<gy[Math.max(0,Math.min(W,Math.floor(x)))])circ(c,x,y,2,'rgba(255,255,255,.8)')}}
  if(sh){const k=Math.min(shot.tr.length-1,Math.floor((t-shot.t0)/1000*45));const q=shot.tr[k];circ(c,q[0],q[1],5,'#fff')}
  if(boom&&t>boom.t0){const a=(t-boom.t0)/500;if(a<1){c.globalAlpha=1-a;circ(c,boom.x,boom.y,10+a*30,'#ffd23f');circ(c,boom.x,boom.y,6+a*18,'#ff4d2f');c.globalAlpha=1}}
  T(c,'Wind '+(wind<0?'◀ ':'')+Math.abs(wind)+(wind>0?' ▶':''),W/2,GY0+10,15,'rgba(255,255,255,.85)');
  drawBtn(c,o.my&&!!aim,'FEUER!')}})}

/* 5) Minigolf-Duell */
{const W=360,Y0=92,Y1=420;let ob,hole,ball,shots,traj,aim,sunk,rnd0;
const sim=(b,vx,vy)=>{let x=b.x,y=b.y;const tr=[[x,y]];let ok=false;for(let i=1;i<1500;i++){x+=vx/120;y+=vy/120;
  if(x<10){x=10;vx=-vx*.9}if(x>W-10){x=W-10;vx=-vx*.9}if(y<Y0+10){y=Y0+10;vy=-vy*.9}if(y>Y1-10){y=Y1-10;vy=-vy*.9}
  for(const o of ob){const px=Math.max(o.x,Math.min(o.x+o.w,x)),py=Math.max(o.y,Math.min(o.y+o.h,y)),dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2<49){if(d2>.01){const d=Math.sqrt(d2);x=px+dx/d*7.1;y=py+dy/d*7.1;const dp=vx*dx/d+vy*dy/d;if(dp<0){vx-=2*dp*dx/d;vy-=2*dp*dy/d;vx*=.9;vy*=.9}}else{y=o.y-8;vy=-Math.abs(vy)}}}
  const hd=(x-hole.x)*(x-hole.x)+(y-hole.y)*(y-hole.y),sp=Math.sqrt(vx*vx+vy*vy);if(hd<121&&sp<330){tr.push([hole.x,hole.y]);return{x:hole.x,y:hole.y,tr,in:1}}
  vx*=.985;vy*=.985;if(i%2===0)tr.push([x,y]);if(sp<7)break}
  return{x,y,tr,in:0}};
tg({id:'golf',name:'Minigolf-Duell',color:'#6fcf3a',h:495,
 desc:'Wer lochte zuerst ein? Jeder hat 6 Schläge. Zielen mit Gefühl, Wände helfen beim Bandenschuss.',help:'Berühre das Feld oder fahre mit der Maus dorthin, wohin der Ball rollen soll. Je weiter weg von deinem Ball, desto kräftiger der Schlag. Dann „SCHLAG!“ tippen. Wände und Hindernisse werfen den Ball zurück. Zu schnelle Bälle rollen über das Loch hinweg. Wer zuerst einlocht, gewinnt; sonst gewinnt, wer nach 6 Schlägen näher am Loch liegt.',
 art:ART('#154a1c','<rect x="30" y="20" width="260" height="140" rx="14" fill="#2f9a3a"/><rect x="120" y="80" width="80" height="12" fill="#8b5a2b"/><circle cx="160" cy="45" r="9" fill="#111"/><circle cx="160" cy="135" r="7" fill="#fff"/><path d="M160 130L160 60" stroke="#fff" stroke-dasharray="5 5"/>')},
{init(g,rnd){rnd0=rnd;ob=[];const n=3;for(let i=0;i<n;i++){const w=70+Math.floor(rnd()*40);ob.push({x:15+Math.floor(rnd()*(W-30-w)),y:190+i*66+Math.floor(rnd()*10),w,h:14})}
  hole={x:50+Math.floor(rnd()*260),y:Y0+40};ball=[{x:150,y:Y1-30},{x:210,y:Y1-30}];shots=[0,0];traj=null;aim=null;sunk=-1},
 click(p,me){if(inBtn(p)){if(!aim)return null;const v=clampV(aim.dx,aim.dy,3.4,420,60);aim=null;return v}if(p.y>Y0&&p.y<BTN.y){aim={dx:p.x-ball[me].x,dy:p.y-ball[me].y}}return null},
 apply(m,p){const r=sim(ball[p],m.vx,m.vy);traj={p,tr:r.tr,t0:now(),dur:Math.max(400,r.tr.length*2/120*1000)};ball[p]={x:r.x,y:r.y};shots[p]++;
  if(r.in)return{win:p,label:'Eingelocht in '+shots[p]+' Schlägen'};
  if(shots[0]>=6&&shots[1]>=6){const d=q=>(ball[q].x-hole.x)*(ball[q].x-hole.x)+(ball[q].y-hole.y)*(ball[q].y-hole.y),a=d(0),b=d(1);return a===b?{draw:1}:{win:a<b?0:1,label:'Näher am Loch'}}
  let nx=1-p;if(shots[nx]>=6)nx=p;return{next:nx,delay:traj.dur}},
 paint(c,o){const me=o.mine,t=now();rr(c,6,Y0-6,W-12,Y1-Y0+12,14,'#2f9a3a');rr(c,6,Y0-6,W-12,Y1-Y0+12,14,'rgba(0,0,0,0)');c.strokeStyle='#6b4a2e';c.lineWidth=6;c.strokeRect(8,Y0-4,W-16,Y1-Y0+8);
  for(const q of ob)rr(c,q.x,q.y,q.w,q.h,4,'#8b5a2b');circ(c,hole.x,hole.y,11,'#0d0d0d');
  c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(hole.x,hole.y);c.lineTo(hole.x,hole.y-26);c.stroke();c.fillStyle=C[0];c.fillRect(hole.x,hole.y-26,14,9);
  const mv=traj&&t-traj.t0<traj.dur;
  for(let p=0;p<2;p++){let x=ball[p].x,y=ball[p].y;if(mv&&traj.p===p){const k=Math.min(traj.tr.length-1,Math.floor((t-traj.t0)/1000*60));x=traj.tr[k][0];y=traj.tr[k][1]}circ(c,x,y,7,C[p]);circ(c,x,y,7,'#fff',2)}
  if(o.my&&o.hov&&!inBtn(o.hov)&&o.hov.y>Y0&&o.hov.y<BTN.y)aim={dx:o.hov.x-ball[me].x,dy:o.hov.y-ball[me].y};
  if(o.my&&aim&&!mv){const v=clampV(aim.dx,aim.dy,3.4,420,60);const l=Math.sqrt(v.vx*v.vx+v.vy*v.vy);for(let i=1;i<=6;i++)circ(c,ball[me].x+v.vx/l*i*14*(l/300+.4),ball[me].y+v.vy/l*i*14*(l/300+.4),2.5,'rgba(255,255,255,.8)')}
  T(c,'Schläge  Du '+shots[me]+'/6 · Gegner '+shots[1-me]+'/6',W/2,Y1+17,14,'rgba(255,255,255,.7)');
  drawBtn(c,o.my&&!!aim,'SCHLAG!')}})}
}
