/* Neue Einzelspiele II: Klangfolge, Mondlandung, Korbwurf, Turmbau, Edelstein-Tausch (nutzen SH.solo aus solo1.js) */
{
const solo=SH.solo,A=(svg,bg)=>'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="'+bg+'"/>'+svg+'</svg>';
const BG='#14183a';

/* 1) Klangfolge */
solo({id:'klang',name:'Klangfolge',color:'#ff7ac0',tag:'Gedächtnis',cat:'arcade',w:360,h:450,
 desc:'Vier leuchtende Felder spielen eine Melodie vor. Merke sie dir und spiele sie nach, jede Runde wird länger.',
 help:'Schau und hör gut zu: Die Felder leuchten nacheinander auf. Danach tippst du dieselbe Reihenfolge nach. Mit der Tastatur geht das auch mit den Tasten 1, 2, 3 und 4. Ein Fehler beendet das Spiel. Wie lang ist deine Melodie?',
 art:A('<rect x="70" y="20" width="85" height="65" rx="14" fill="#ff4d6d"/><rect x="165" y="20" width="85" height="65" rx="14" fill="#ffd23f"/><rect x="70" y="95" width="85" height="65" rx="14" fill="#2fd27a"/><rect x="165" y="95" width="85" height="65" rx="14" fill="#5aa8ff"/>',BG)},
 g=>{const COL=['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff'],FQ=[262,330,392,523];let seq,ph,idx,timer,lit,litT,speed;
  const flash=i=>{lit=i;litT=.28;SH.tone(FQ[i],.28,'sine',.12)};
  g.reset=()=>{speed=g.D(.75,.6,.45);seq=[];g.over=false;add();g.intro('Hör gut zu und merk dir die Reihenfolge der Töne. Dann spiele sie nach!')};
  function add(){seq.push(Math.floor(Math.random()*4));ph='wait';timer=.9;idx=0;lit=-1}
  g.upd=dt=>{if(g.over||g.s.shown())return;litT-=dt;if(litT<=0)lit=-1;timer-=dt;
   if(ph==='wait'&&timer<=0){ph='show';idx=0;timer=0}
   if(ph==='show'&&timer<=0){if(idx>=seq.length){ph='input';idx=0;lit=-1}else{flash(seq[idx]);idx++;timer=speed}}};
  const press=i=>{if(g.over||g.s.shown()||ph!=='input')return;flash(i);if(i!==seq[idx]){g.over=true;SH.tone(110,.5,'sawtooth',.1);const r=seq.length-1;setTimeout(()=>g.end(r*100+idx*5,'Melodie mit '+r+' Tönen','Gut gehört!',Math.min(15,2+r)),600);return}
   idx++;if(idx>=seq.length){ph='wait';timer=.9;if(seq.length>0)SH.click&&0;seq.length;add()}};
  g.tap(p=>{const c=Math.floor(p.x/180),r=Math.floor((p.y-90)/170);if(p.y<90||p.y>430||c<0||c>1)return;press(r*2+c)});
  g.key=(e,d)=>{if(!d)return;const m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3}[e.code];if(m!=null)press(m)};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Länge '+seq.length,180,48,26);g.txt(ph==='input'?'Du bist dran!':ph==='show'?'Merk dir die Folge …':'Gleich geht es los',180,76,17,ph==='input'?'#2fd27a':'rgba(255,255,255,.7)');
   for(let i=0;i<4;i++){const x=(i%2)*180+10,y=96+Math.floor(i/2)*170;c.globalAlpha=lit===i?1:.45;g.rr(x,y,160,160,26,COL[i]);c.globalAlpha=1;if(lit===i){c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.roundRect?c.roundRect(x,y,160,160,26):c.rect(x,y,160,160);c.stroke()}g.txt(String(i+1),x+80,y+98,46,'rgba(0,0,0,.25)')}}});

/* 2) Mondlandung */
solo({id:'mond',name:'Mondlandung',color:'#c8c8ff',tag:'Geschick',cat:'arcade',w:360,h:520,
 desc:'Lande sanft auf der Landeplattform. Zu schnell, und es kracht! Dein Treibstoff ist begrenzt.',
 help:'Halte ▲ (oder Pfeil hoch / W), um den Antrieb zu zünden, und ◀ ▶ (oder Pfeile / A, D), um zur Seite zu steuern. Lande langsam (Geschwindigkeit unter den Grenzwerten) auf der gelben Plattform. Jede Landung bringt Punkte, danach wird es schwerer. Sparsam mit dem Treibstoff!',
 art:A('<path d="M0 150l60-20 50 15 40-5h50l50 12 70-18v46H0z" fill="#8a8aa8"/><rect x="130" y="138" width="60" height="6" fill="#ffd23f"/><path d="M155 60l10-10 10 10v22h-20z" fill="#fff"/><path d="M165 84l-5 14h10z" fill="#ff9f5a"/>',BG)},
 g=>{let L,ter,pad,lvl,score,fuel,keys={},ptr={},crash,t;const BY=442;
  const gen=()=>{const pw=Math.max(34,g.D(86,70,56)-lvl*4),px=40+Math.floor(Math.random()*(g.W-80-pw));pad={x:px,w:pw};ter=[];for(let x=0;x<=g.W;x+=10){let h=Math.floor(Math.random()*60)+30;ter.push(h)}for(let i=0;i<ter.length;i++){const x=i*10;if(x>=px&&x<=px+pw)ter[i]=60}
   for(let i=1;i<ter.length-1;i++){const x=i*10;if(x<px-10||x>px+pw+10)ter[i]=(ter[i-1]+ter[i]+ter[i+1])/3}
   L={x:40+Math.random()*(g.W-80),y:70,vx:(Math.random()-.5)*30,vy:0};fuel=Math.max(45,g.D(100,90,80)-lvl*4);crash=null;t=0};
  g.reset=()=>{lvl=0;score=0;g.over=false;gen();g.intro('Lande sanft auf der gelben Plattform. Halte ▲ zum Zünden.')};
  const gy=x=>{const i=Math.max(0,Math.min(ter.length-2,Math.floor(x/10))),f=(x-i*10)/10;return g.H-ter[i]*(1-f)-ter[i+1]*f-(g.H-BY-60)+0};
  const btn=[[20,'L'],[135,'U'],[250,'R']];
  const inb=p=>{if(p.y<BY+20)return null;for(const[x,k]of btn)if(p.x>=x&&p.x<=x+90)return k;return null};
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;const k=inb(g.s.pos(e));if(k){ptr[e.pointerId]=k;try{g.s.cv.setPointerCapture(e.pointerId)}catch(x){}}});
  for(const ev of['pointerup','pointercancel'])g.s.el.addEventListener(ev,e=>{delete ptr[e.pointerId]});
  g.key=(e,d)=>{keys[e.code]=d;if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Space'].includes(e.code))e.preventDefault&&e.preventDefault()};
  g.upd=dt=>{if(g.over||g.s.shown()||crash)return;t+=dt;const P=Object.values(ptr),up=(keys.ArrowUp||keys.KeyW||keys.Space||P.includes('U'))&&fuel>0,lf=(keys.ArrowLeft||keys.KeyA||P.includes('L'))&&fuel>0,rt=(keys.ArrowRight||keys.KeyD||P.includes('R'))&&fuel>0;
   g.thr=up;g.lf=lf;g.rt=rt;if(up)fuel-=13*dt;if(lf||rt)fuel-=5*dt;fuel=Math.max(0,fuel);
   L.vy+=(48-(up?105:0))*dt;L.vx+=((rt?60:0)-(lf?60:0))*dt;L.x+=L.vx*dt;L.y+=L.vy*dt;if(L.x<8){L.x=8;L.vx=0}if(L.x>g.W-8){L.x=g.W-8;L.vx=0}
   const ground=BY+60-ter[Math.max(0,Math.min(ter.length-1,Math.round(L.x/10)))]+0;const gnd=g.H-80-(ter[Math.max(0,Math.min(ter.length-1,Math.round(L.x/10)))]-30);
   if(L.y+14>=gnd){const on=L.x>=pad.x&&L.x<=pad.x+pad.w,okv=Math.abs(L.vy)<45&&Math.abs(L.vx)<28;if(on&&okv){const pts=100+Math.round(fuel)*3+lvl*25;score+=pts;lvl++;SH.jingle();crash={ok:1,t:0,pts};setTimeout(()=>{if(!g.over){gen()}},1100)}else{crash={ok:0,t:0};g.over=true;SH.tone(90,.6,'sawtooth',.12);setTimeout(()=>g.end(score,(lvl)+' Landungen','Bruchlandung!',Math.min(15,2+lvl*2)),1000)}}};
  g.draw=()=>{const c=g.c;c.fillStyle='#0a0c28';c.fillRect(0,0,g.W,g.H);for(let i=0;i<30;i++){c.fillStyle='rgba(255,255,255,.5)';c.fillRect((i*83)%360,(i*47)%400,1.5,1.5)}
   const base=g.H-80;c.fillStyle='#8a8aa8';c.beginPath();c.moveTo(0,g.H);for(let i=0;i<ter.length;i++)c.lineTo(i*10,base-(ter[i]-30));c.lineTo(g.W,g.H);c.fill();
   c.fillStyle='#ffd23f';c.fillRect(pad.x,base-30-1,pad.w,5);
   g.txt('Landung '+(lvl+1)+'  ·  Punkte '+score,180,34,20);
   g.txt('Tempo ↓ '+Math.round(Math.max(0,L.vy))+'  ↔ '+Math.round(Math.abs(L.vx)),20,64,15,Math.abs(L.vy)<45&&Math.abs(L.vx)<28?'#2fd27a':'#ff9f5a','left');
   g.rr(230,52,110,12,6,'rgba(255,255,255,.15)');g.rr(230,52,110*fuel/100,12,6,fuel<25?'#ff4d6d':'#2fd27a');g.txt('Sprit',224,64,13,'#fff','right');
   if(!(crash&&!crash.ok)){const x=L.x,y=L.y;if(g.thr&&!crash){c.fillStyle='#ff9f5a';c.beginPath();c.moveTo(x-5,y+8);c.lineTo(x+5,y+8);c.lineTo(x,y+20+Math.random()*8);c.fill()}c.fillStyle='#e8e8f8';c.beginPath();c.moveTo(x-9,y+8);c.lineTo(x-6,y-8);c.lineTo(x,y-14);c.lineTo(x+6,y-8);c.lineTo(x+9,y+8);c.fill();c.strokeStyle='#e8e8f8';c.lineWidth=3;c.beginPath();c.moveTo(x-8,y+8);c.lineTo(x-13,y+14);c.moveTo(x+8,y+8);c.lineTo(x+13,y+14);c.stroke();c.fillStyle='#5aa8ff';c.beginPath();c.arc(x,y-3,4,0,7);c.fill()}
   else{c.fillStyle='#ff9f5a';c.beginPath();c.arc(L.x,L.y,22,0,7);c.fill()}
   if(crash&&crash.ok)g.txt('Gelandet! +'+crash.pts,180,200,34,'#2fd27a');
   for(const[x,k]of btn){const on=(Object.values(ptr).includes(k))||(k==='U'&&(keys.ArrowUp||keys.KeyW))||(k==='L'&&(keys.ArrowLeft||keys.KeyA))||(k==='R'&&(keys.ArrowRight||keys.KeyD));g.rr(x,BY+22,90,56,16,on?'#ffd23f':'rgba(255,255,255,.14)');g.txt(k==='U'?'▲':k==='L'?'◀':'▶',x+45,BY+60,30,on?'#3a2a00':'#fff')}}});

/* 3) Korbwurf */
solo({id:'korb',name:'Korbwurf',color:'#ff9f1c',tag:'Geschick',cat:'arcade',w:360,h:500,
 desc:'Zehn Würfe, ein Korb. Ziehe den Ball zurück, zeige die Flugbahn und versenke ihn. Mit Köpfchen auch über die Bande!',
 help:'Berühre den Ball, ziehe ihn nach hinten (wie bei einer Schleuder) und lass los. Die gestrichelte Linie zeigt dir die Flugbahn. Ein sauberer Treffer ohne Ring bringt 3 Punkte, ein Treffer über den Ring 2 Punkte. Du darfst auch das Brett treffen. Auf Mittel und Schwer wandert der Korb, auf Schwer weht Wind.',
 art:A('<rect x="228" y="30" width="8" height="70" fill="#ddd"/><path d="M180 90h50" stroke="#ff7a2f" stroke-width="6"/><path d="M185 92l10 24h20l10-24" stroke="#fff" fill="none" stroke-width="2"/><circle cx="90" cy="140" r="16" fill="#ff9f1c"/><path d="M96 130q40-60 84-40" stroke="#fff" stroke-dasharray="5 5" fill="none" stroke-width="3"/>',BG)},
 g=>{let ball,shot,hoop,wind,n,score,pull,res,resT,rim,vel;const BX=60,BY=410,SH_N=10;
  const newHoop=()=>{const d=g.dif?0:0;hoop={x:g.D(270,200+Math.random()*90,200+Math.random()*90),y:g.D(210,150+Math.random()*100,150+Math.random()*110)};wind=g.D(0,0,(Math.random()-.5)*130)};
  g.reset=()=>{n=0;score=0;g.over=false;shot=null;pull=null;res='';resT=0;ball={x:BX,y:BY,vx:0,vy:0};newHoop();g.intro('Zehn Würfe. Ziehe den Ball zurück und lass los.')};
  const traj=(vx,vy)=>{const pts=[];let x=BX,y=BY;for(let i=1;i<=30;i++){vx+=wind*(1/60);vy+=620/60;x+=vx/60;y+=vy/60;if(i%2===0)pts.push([x,y])}return pts};
  const vOf=p=>{let dx=BX-p.x,dy=BY-p.y;const l=Math.sqrt(dx*dx+dy*dy)||1,k=Math.min(l,130)/l;return{vx:dx*k*4.2,vy:dy*k*4.2}};
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||g.over||shot||g.s.shown())return;const p=g.s.pos(e);if(Math.hypot(p.x-BX,p.y-BY)<60){pull=p;try{g.s.cv.setPointerCapture(e.pointerId)}catch(x){}}});
  g.s.el.addEventListener('pointermove',e=>{if(pull)pull=g.s.pos(e)});
  const rel=()=>{if(!pull)return;const v=vOf(pull);pull=null;if(Math.hypot(v.vx,v.vy)<60)return;shot={vx:v.vx,vy:v.vy,x:BX,y:BY,passed:false,rim:false,t:0};ball={x:BX,y:BY};n++;SH.tone(300,.1,'triangle',.07,500)};
  g.s.el.addEventListener('pointerup',rel);g.s.el.addEventListener('pointercancel',()=>{pull=null});
  g.upd=dt=>{resT-=dt;if(!shot)return;const B=shot;for(let i=0;i<2;i++){const h=dt/2;B.vx+=wind*h;B.vy+=620*h;const px=B.x,py=B.y;B.x+=B.vx*h;B.y+=B.vy*h;
    if(B.x>hoop.x+46&&B.y>hoop.y-60&&B.y<hoop.y+8&&B.vx>0){B.x=hoop.x+46;B.vx=-B.vx*.55;B.rim=true}
    for(const rx of[hoop.x-24,hoop.x+24]){if(Math.hypot(B.x-rx,B.y-hoop.y)<10){const dx=B.x-rx,dy=B.y-hoop.y,d=Math.hypot(dx,dy)||1;B.x=rx+dx/d*10;B.y=hoop.y+dy/d*10;const dp=B.vx*dx/d+B.vy*dy/d;if(dp<0){B.vx-=1.7*dp*dx/d;B.vy-=1.7*dp*dy/d}B.rim=true}}
    if(!B.passed&&py<hoop.y&&B.y>=hoop.y&&B.vy>0&&B.x>hoop.x-24&&B.x<hoop.x+24){B.passed=true;const pts=B.rim?2:3;score+=pts;res=(B.rim?'Treffer! +2':'Swish! +3');resT=1.1;SH.jingle&&pts===3&&SH.jingle();SH.tone(700,.15,'sine',.08)}}
   ball={x:B.x,y:B.y};if(B.y>g.H+30||B.x>g.W+30||B.x<-30){const was=B.passed;shot=null;ball={x:BX,y:BY};if(!was){res='Daneben';resT=.7}if(n>=SH_N){g.over=true;setTimeout(()=>g.end(score,score+' Punkte in '+SH_N+' Würfen','Zielwasser getrunken!',Math.min(15,Math.round(score/3))),900)}else newHoop()}};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Wurf '+Math.min(n+(shot?0:1),SH_N)+' / '+SH_N+'  ·  Punkte '+score,180,40,22);if(wind)g.txt('Wind '+(wind<0?'◀ ':'')+Math.abs(Math.round(wind))+(wind>0?' ▶':''),180,66,15,'rgba(255,255,255,.7)');
   c.fillStyle='#2c3060';c.fillRect(0,BY+22,g.W,g.H);const h=hoop;c.fillStyle='#ddd';c.fillRect(h.x+46,h.y-70,8,76);c.fillStyle='#fff';c.fillRect(h.x+46,h.y-40,8,30);
   c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.beginPath();for(let i=0;i<5;i++){c.moveTo(h.x-24+i*12,h.y);c.lineTo(h.x-16+i*8,h.y+26)}c.moveTo(h.x-16,h.y+14);c.lineTo(h.x+16,h.y+14);c.stroke();
   c.strokeStyle='#ff5a2a';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(h.x-24,h.y);c.lineTo(h.x+24,h.y);c.stroke();
   if(pull&&!shot){const v=vOf(pull);c.fillStyle='rgba(255,255,255,.8)';for(const q of traj(v.vx,v.vy))c.fillRect(q[0]-2,q[1]-2,4,4);c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3;c.beginPath();c.moveTo(BX,BY);c.lineTo(Math.max(5,pull.x),pull.y);c.stroke()}
   const b=shot?ball:(pull?{x:Math.max(10,pull.x),y:pull.y}:ball);c.fillStyle='#ff9f1c';c.beginPath();c.arc(b.x,b.y,15,0,7);c.fill();c.strokeStyle='#7a3a00';c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,15,0,7);c.moveTo(b.x-15,b.y);c.lineTo(b.x+15,b.y);c.moveTo(b.x,b.y-15);c.lineTo(b.x,b.y+15);c.stroke();
   if(resT>0)g.txt(res,180,260,34,res==='Daneben'?'#ff9f5a':'#2fd27a')}});

/* 4) Turmbau */
solo({id:'turm',name:'Turmbau',color:'#b46bff',tag:'Geschick',cat:'arcade',w:360,h:520,
 desc:'Stapele Klötze zu einem hohen Turm. Wer genau zielt, behält einen breiten Turm.',
 help:'Der Klotz fährt hin und her. Tippe (oder drücke die Leertaste), um ihn fallen zu lassen. Was übersteht, wird abgeschnitten. Triffst du fast genau, bleibt der Klotz ganz und du bekommst Bonuspunkte. Fällt ein Klotz komplett daneben, ist das Spiel aus.',
 art:A('<rect x="110" y="130" width="100" height="22" fill="#b46bff"/><rect x="120" y="106" width="86" height="22" fill="#7b4fd6"/><rect x="125" y="82" width="76" height="22" fill="#5aa8ff"/><rect x="128" y="58" width="68" height="22" fill="#2fd27a"/><rect x="95" y="34" width="68" height="20" fill="#ffd23f" opacity=".7"/>',BG)},
 g=>{let st,cur,dir,x,w,floors,speed,score,perfect,cam,fall;const BH=24,BASE=470;
  const hue=i=>'hsl('+((i*28)%360)+' 70% 60%)';
  g.reset=()=>{st=[{x:110,w:140}];floors=0;score=0;perfect=0;cam=0;fall=null;w=140;x=0;dir=1;g.over=false;speed=g.D(120,150,185);g.intro('Tippe, um den Klotz fallen zu lassen. Zielen auf den Turm!')};
  const drop=()=>{if(g.over||g.s.shown()||fall)return;const top=st[st.length-1],l=Math.max(x,top.x),r=Math.min(x+w,top.x+top.w),ov=r-l;
   if(ov<=0){g.over=true;fall={x,w,y:0,v:0,t:0};SH.tone(120,.5,'sawtooth',.1);setTimeout(()=>g.end(score,floors+' Stockwerke','Turm eingestürzt!',Math.min(15,2+Math.floor(floors/2))),1100);return}
   if(Math.abs(x-top.x)<5){x=top.x;w=top.w;perfect++;score+=10+perfect*3;SH.tone(660+perfect*40,.12,'triangle',.08)}else{perfect=0;fall={x:x<top.x?x:r,w:x<top.x?l-x:x+w-r,y:0,v:0,t:0,cut:true};w=ov;x=l;score+=10;SH.tone(440,.08,'square',.05)}
   st.push({x,w});floors++;speed=Math.min(g.D(240,300,360),speed*1.03);cam=Math.max(0,(floors-8)*BH);x=dir>0?-w:g.W}
  g.tap(()=>drop());g.key=(e,d)=>{if(d&&(e.code==='Space'||e.code==='Enter')){e.preventDefault&&e.preventDefault();drop()}};
  g.upd=dt=>{if(g.over&&!fall||g.s.shown())return;if(!g.over){x+=dir*speed*dt;if(x+w>g.W+20)dir=-1;if(x<-20)dir=1}if(fall){fall.v+=900*dt;fall.y+=fall.v*dt;fall.t+=dt;if(fall.y>400)fall=g.over?fall:null}};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Stockwerke '+floors+'  ·  Punkte '+score,180,44,22);if(perfect>1)g.txt('Perfekt ×'+perfect,180,72,16,'#ffd23f');
   const yb=i=>BASE-i*BH+Math.min(cam,Math.max(0,(floors-8)*BH))-0;
   for(let i=0;i<st.length;i++){const y=yb(i);if(y>g.H||y<80)continue;g.rr(st[i].x,y,st[i].w,BH-2,4,hue(i))}
   if(!g.over||!fall){const y=yb(st.length);g.rr(x,y-(floors>=8?0:0),w,BH-2,4,hue(st.length));c.globalAlpha=.25;c.fillStyle='#fff';c.fillRect(x,y,w,3);c.globalAlpha=1}
   if(fall){const y=yb(st.length-(fall.cut?1:0))+fall.y;g.rr(fall.x,y,fall.w,BH-2,4,hue(st.length))}}});

/* 5) Edelstein-Tausch */
solo({id:'edel',name:'Edelstein-Tausch',color:'#2fd2d2',tag:'Match-3',cat:'denken',w:360,h:500,
 desc:'Tausche Nachbarn und bringe drei gleiche Edelsteine in eine Reihe. Ketten bringen Extrapunkte!',
 help:'Tippe auf einen Stein und dann auf einen Nachbarn, oder wische über den Stein, um beide zu tauschen. Drei oder mehr gleiche in einer Reihe (waagerecht oder senkrecht) verschwinden, und neue fallen nach. Ein Tausch ohne Treffer geht zurück und kostet keinen Zug. Sammle in deinen Zügen so viele Punkte wie möglich.',
 art:A('<g>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>'<circle cx="'+(80+c*40)+'" cy="'+(30+r*38)+'" r="15" fill="'+['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff'][(r*2+c*3)%5]+'"/>').join('')).join('')+'</g>',BG)},
 g=>{const N=7,CS=44,X0=26,Y0=104,COL=['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff','#ff9f1c'];let K,b,off,moves,score,sel,state,tm,flash,combo,swapA;
  const rnd=()=>Math.floor(Math.random()*K);
  const matches=()=>{const m=new Set();for(let r=0;r<N;r++)for(let c=0;c<N;c++){const v=b[r][c];if(v<0)continue;if(c<N-2&&b[r][c+1]===v&&b[r][c+2]===v){m.add(r+','+c);m.add(r+','+(c+1));m.add(r+','+(c+2))}if(r<N-2&&b[r+1][c]===v&&b[r+2][c]===v){m.add(r+','+c);m.add((r+1)+','+c);m.add((r+2)+','+c)}}return m};
  const hasMove=()=>{for(let r=0;r<N;r++)for(let c=0;c<N;c++)for(const[dr,dc]of[[0,1],[1,0]]){const a=r+dr,d=c+dc;if(a>=N||d>=N)continue;[b[r][c],b[a][d]]=[b[a][d],b[r][c]];const ok=matches().size>0;[b[r][c],b[a][d]]=[b[a][d],b[r][c]];if(ok)return true}return false};
  const fresh=()=>{do{b=Array.from({length:N},()=>Array.from({length:N},rnd))}while(matches().size||!hasMove())};
  g.reset=()=>{K=g.D(5,6,6);moves=g.D(30,25,20);score=0;sel=null;state='idle';combo=0;flash=null;off=Array.from({length:N},()=>Array(N).fill(0));fresh();g.over=false;g.intro('Tausche Nachbarn: 3 gleiche in einer Reihe verschwinden.')};
  const trySwap=(a,d)=>{if(state!=='idle'||g.over||g.s.shown())return;const[r,c]=a,[r2,c2]=d;if(Math.abs(r-r2)+Math.abs(c-c2)!==1)return;[b[r][c],b[r2][c2]]=[b[r2][c2],b[r][c]];swapA={a,d,t:0,back:!matches().size};state='swap';tm=.16;sel=null;SH.tone(500,.04,'square',.04)};
  const settle=()=>{const m=matches();if(!m.size){combo=0;state='idle';if(moves<=0){g.over=true;SH.jingle();setTimeout(()=>g.end(score,score+' Punkte','Edel!',Math.min(15,2+Math.floor(score/250))),600)}else if(!hasMove()){fresh()}return}
   combo++;flash=[...m].map(k=>k.split(',').map(Number));score+=m.size*10*combo;SH.tone(500+combo*90,.12,'triangle',.07);state='flash';tm=.26};
  const collapse=()=>{for(const[r,c]of flash)b[r][c]=-1;flash=null;for(let c=0;c<N;c++){let w=N-1;for(let r=N-1;r>=0;r--)if(b[r][c]>=0){if(w!==r){b[w][c]=b[r][c];off[w][c]=-(w-r)*CS;b[r][c]=-1}w--}for(let r=w;r>=0;r--){b[r][c]=rnd();off[r][c]=-(w+1+ (w-r))*CS*1;}}state='fall'};
  g.upd=dt=>{if(g.s.shown())return;if(state==='swap'){tm-=dt;if(tm<=0){if(swapA.back){const[r,c]=swapA.a,[r2,c2]=swapA.d;[b[r][c],b[r2][c2]]=[b[r2][c2],b[r][c]];state='idle'}else{moves--;settle()}swapA=null}}
   else if(state==='flash'){tm-=dt;if(tm<=0)collapse()}
   else if(state==='fall'){let any=false;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(off[r][c]<0){off[r][c]=Math.min(0,off[r][c]+700*dt);if(off[r][c]<0)any=true}if(!any)settle()}};
  let sd=null;g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;const p=g.s.pos(e),c=Math.floor((p.x-X0)/CS),r=Math.floor((p.y-Y0)/CS);if(r<0||c<0||r>=N||c>=N)return;sd={r,c,x:p.x,y:p.y}});
  g.s.el.addEventListener('pointerup',e=>{if(!sd)return;const p=g.s.pos(e),dx=p.x-sd.x,dy=p.y-sd.y,s0=sd;sd=null;if(Math.max(Math.abs(dx),Math.abs(dy))>16){trySwap([s0.r,s0.c],Math.abs(dx)>Math.abs(dy)?[s0.r,s0.c+(dx>0?1:-1)]:[s0.r+(dy>0?1:-1),s0.c]);return}
   if(state!=='idle')return;if(sel&&(sel[0]!==s0.r||sel[1]!==s0.c)){trySwap(sel,[s0.r,s0.c]);if(state==='idle')sel=[s0.r,s0.c]}else sel=sel&&sel[0]===s0.r&&sel[1]===s0.c?null:[s0.r,s0.c]});
  const gem=(c,t,x,y,r)=>{c.fillStyle=COL[t];c.beginPath();if(t===0)c.arc(x,y,r,0,7);else if(t===1){c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y)}else if(t===2){c.rect(x-r*.85,y-r*.85,r*1.7,r*1.7)}else if(t===3){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8)}else if(t===4){for(let i=0;i<6;i++){const a=i*Math.PI/3;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}}else{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.5:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}}c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.22,0,7);c.fill()};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Punkte '+score,180,46,26);g.txt('Züge '+moves,180,78,18,moves<=5?'#ff9f5a':'rgba(255,255,255,.75)');g.rr(X0-6,Y0-6,N*CS+12,N*CS+12,14,'#1e2350');
   for(let r=0;r<N;r++)for(let q=0;q<N;q++){const v=b[r][q];if(v<0)continue;let x=X0+q*CS+CS/2,y=Y0+r*CS+CS/2+off[r][q];if(swapA){if(swapA.a[0]===r&&swapA.a[1]===q){const k=1-Math.max(0,swapA.t||0);x+=0}}
    const fl=flash&&flash.some(f=>f[0]===r&&f[1]===q);if(fl){c.globalAlpha=.5+Math.sin(performance.now()/40)*.4}if(sel&&sel[0]===r&&sel[1]===q){c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(X0+q*CS+3,Y0+r*CS+3,CS-6,CS-6)}if(y>Y0-CS/2)gem(c,v,x,y,fl?CS*.46:CS*.36);c.globalAlpha=1}
   if(combo>1&&state!=='idle')g.txt('Kette ×'+combo+'!',180,Y0+N*CS+40,28,'#ffd23f')}});
}
