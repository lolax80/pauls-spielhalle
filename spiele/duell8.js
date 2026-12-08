/* Zu zweit, Etappe 6: Arcade-Duelle II (Echtzeit, Gastgeber rechnet). Baukasten: SH.duo.rtGame */
{
const rt=SH.duo.rtGame,ART=SH.duo.ART,C=['#ff7a2f','#5aa8ff'];
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const mg=(s,o)=>{for(const k in o)if(k!=='k')s[k]=o[k]};
const drag=(t,p,me,my)=>{if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x;my.y=p.y}if(t==='up')my.on=false};
const moveTo=(o,i,sp,dt)=>{if(!i.on||i.x==null)return;const dx=i.x-o.x,dy=i.y-o.y,d=Math.sqrt(dx*dx+dy*dy);if(d>3){const m=Math.min(d,sp*dt);o.x+=dx/d*m;o.y+=dy/d*m}};
const sc2=(c,a,b,o,y)=>o.txt('Du '+a+'  :  '+b+' Gegner',180,y,18,'rgba(255,255,255,.75)');

/* 1) Irrgarten-Rennen */
{const NB=15,NH=17,B=22,OX=15,OY=82;
const gen=rnd=>{const w=Array(NB*NH).fill(true),cw=7,ch=8,seen=Array(cw*ch).fill(false),st=[[3,ch-1]];seen[(ch-1)*cw+3]=true;w[(2*(ch-1)+1)*NB+2*3+1]=false;
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>{const a=x+d[0],b=y+d[1];return a>=0&&b>=0&&a<cw&&b<ch&&!seen[b*cw+a]});if(!nb.length){st.pop();continue}const d=nb[Math.floor(rnd()*nb.length)],a=x+d[0],b=y+d[1];seen[b*cw+a]=true;w[(2*b+1)*NB+2*a+1]=false;w[(2*y+1+d[1])*NB+2*x+1+d[0]]=false;st.push([a,b])}
  for(let i=0;i<14;i++){const x=1+Math.floor(rnd()*(NB-2)),y=1+Math.floor(rnd()*(NH-2));if(x%2!==y%2)w[y*NB+x]=false}return w};
const hit=(w,x,y)=>{for(const[dx,dy]of[[-6,-6],[6,-6],[-6,6],[6,6]]){const bx=Math.floor((x+dx-OX)/B),by=Math.floor((y+dy-OY)/B);if(bx<0||by<0||bx>=NB||by>=NH||w[by*NB+bx])return true}return false};
const GX=OX+7*B+B/2,GY=OY+1*B+B/2,SXp=OX+7*B+B/2,SYp=OY+15*B+B/2;
rt({id:'irr',name:'Irrgarten-Rennen',color:'#7bd63a',h:500,
 desc:'Beide starten unten im selben Irrgarten, das Ziel liegt oben in der Mitte. Wer zuerst da ist, gewinnt.',help:'Halte den Finger (oder die Maus) auf das Spielfeld, deine Kugel läuft dorthin und biegt um Ecken, wenn der Weg frei ist. Findet den Weg zum Ziel in der Mitte oben. Der Irrgarten ist für beide gleich.',
 art:ART('#10260e','<path d="M60 150V30h60v90h60V30h60v120" stroke="#7bd63a" stroke-width="10" fill="none" stroke-linejoin="round"/><circle cx="90" cy="150" r="10" fill="#ff7a2f"/><circle cx="250" cy="150" r="10" fill="#5aa8ff"/><path d="M160 20l8 8-8 8-8-8z" fill="#ffd23f"/>')},
{myInit:()=>({}),init(rnd){return{w:gen(rnd),p:[{x:SXp-6,y:SYp},{x:SXp+6,y:SYp}]}},pointer:drag,
 step(s,dt,ins){for(let p=0;p<2;p++){const o=s.p[p],i=ins[p];if(!i.on||i.x==null)continue;const dx=i.x-o.x,dy=i.y-o.y,d=Math.sqrt(dx*dx+dy*dy);if(d<3)continue;const m=Math.min(d,125*dt),mx=dx/d*m,my=dy/d*m;if(!hit(s.w,o.x+mx,o.y))o.x+=mx;if(!hit(s.w,o.x,o.y+my))o.y+=my}
   for(let p=0;p<2;p++)if(Math.hypot(s.p[p].x-GX,s.p[p].y-GY)<13)return p;return null},
 pack:s=>({p:s.p}),unpack:mg,
 paint(c,s){for(let i=0;i<NB*NH;i++){const x=OX+(i%NB)*B,y=OY+Math.floor(i/NB)*B;if(s.w[i])rr(c,x,y,B,B,3,'#2a4a24');else rr(c,x,y,B,B,0,'#17300f')}
  c.fillStyle='#ffd23f';c.beginPath();c.moveTo(GX,GY-10);c.lineTo(GX+10,GY);c.lineTo(GX,GY+10);c.lineTo(GX-10,GY);c.fill();for(let p=0;p<2;p++){circ(c,s.p[p].x,s.p[p].y,7,C[p]);circ(c,s.p[p].x,s.p[p].y,7,'#fff',2)}},
 hud(c,s,o){o.txt('Zuerst am gelben Ziel gewinnt',180,OY+NH*B+22,15,o.C[o.me])},label:()=>'Zuerst im Ziel'})}

/* 2) Fangen-Duell */
{const W=360,H=470,Y0=70,TT=40,ROCK=[[110,200,34],[250,300,34],[180,390,22],[90,340,20],[270,150,22]];
rt({id:'fangen',name:'Fangen-Duell',color:'#ff9f5a',h:480,
 desc:'Einer jagt, einer flieht. Wer am Ende weniger lange Fänger war, gewinnt. 40 Sekunden Hetzjagd!',help:'Halte den Finger (oder die Maus) auf das Spielfeld, deine Kugel läuft dorthin. Die rote Kugel mit Krone ist der Fänger. Berührst du den anderen, wirst du nicht mehr Fänger, er aber schon. Nach 40 Sekunden gewinnt, wer weniger Zeit als Fänger hatte. Nach einer Berührung ist eine kurze Schutzzeit.',
 art:ART('#3a1f0e','<circle cx="110" cy="100" r="20" fill="#ff7a2f"/><circle cx="210" cy="80" r="20" fill="#5aa8ff"/><path d="M95 78l8-10 7 7 7-7 8 10z" fill="#ffd23f"/><path d="M135 95l50-12" stroke="#fff" stroke-dasharray="6 6" stroke-width="3"/>')},
{myInit:()=>({}),init(){return{b:[{x:70,y:Y0+60},{x:290,y:H-60}],it:0,t:[0,0],imm:0,time:TT}},pointer:drag,unpack:mg,
 step(s,dt,ins){s.time-=dt;s.imm=Math.max(0,s.imm-dt);s.t[s.it]+=dt;for(let p=0;p<2;p++){const o=s.b[p],sp=p===s.it?195:185;moveTo(o,ins[p],sp,dt);for(const r of ROCK){const dx=o.x-r[0],dy=o.y-r[1],d=Math.sqrt(dx*dx+dy*dy);if(d<r[2]+12&&d>.01){o.x=r[0]+dx/d*(r[2]+12);o.y=r[1]+dy/d*(r[2]+12)}}o.x=cl(o.x,14,W-14);o.y=cl(o.y,Y0+14,456)}
   if(!s.imm&&Math.hypot(s.b[0].x-s.b[1].x,s.b[0].y-s.b[1].y)<28){s.it=1-s.it;s.imm=1.3;SH.tone(300,.2,'sawtooth',.07)}
   if(s.time<=0){const a=s.t[0],b=s.t[1];return Math.abs(a-b)<.05?-1:a<b?0:1}return null},
 paint(c,s,o){rr(c,4,Y0,W-8,400,12,'#2a1a14');for(const r of ROCK){circ(c,r[0],r[1],r[2],'#5a4a40');circ(c,r[0],r[1],r[2]-6,'#6b5a50')}
  for(let p=0;p<2;p++){const q=s.b[p];circ(c,q.x,q.y,13,C[p]);circ(c,q.x,q.y,13,'#fff',2);if(p===s.it){circ(c,q.x,q.y,19+Math.sin(o.t*10)*2,'#ff2d4d',3);c.fillStyle='#ffd23f';c.beginPath();c.moveTo(q.x-10,q.y-16);c.lineTo(q.x-7,q.y-26);c.lineTo(q.x,q.y-19);c.lineTo(q.x+7,q.y-26);c.lineTo(q.x+10,q.y-16);c.fill()}}},
 hud(c,s,o){const m=o.me;o.txt('Zeit als Fänger  Du '+s.t[m].toFixed(1)+' s · Gegner '+s.t[1-m].toFixed(1)+' s',180,60,15,'rgba(255,255,255,.85)');o.txt('Noch '+Math.max(0,Math.ceil(s.time))+' s',180,38,22,'#fff');o.txt(s.it===m?'Du bist der Fänger!':'Du bist gejagt!',180,474,16,s.it===m?'#ff4d6d':'#2fd27a')},
 label:s=>s.t[0].toFixed(1)+' s : '+s.t[1].toFixed(1)+' s'})}

/* 3) Sternenfang */
{const W=360,H=500,GOAL=15;
rt({id:'fang',name:'Sternenfang',color:'#ffd23f',h:500,
 desc:'Sterne fallen vom Himmel, und ihr fangt sie mit euren Körben. Aber Vorsicht vor den Bomben! Wer zuerst 15 Punkte hat, gewinnt.',help:'Fahre mit dem Finger (oder der Maus) nach links und rechts, dein Korb folgt dir. Gelbe Sterne geben 1 Punkt, Bomben ziehen dir 2 Punkte ab. Beide Körbe fangen aus demselben Himmel, schnapp dem anderen die Sterne weg! Wer zuerst 15 Punkte hat (oder nach 60 Sekunden vorne liegt), gewinnt.',
 art:ART('#10104a','<path d="M80 30l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#ffd23f"/><path d="M200 60l6 14 15 2-11 10 3 15-13-8-13 8 3-15-11-10 15-2z" fill="#ffd23f"/><circle cx="260" cy="40" r="12" fill="#222"/><path d="M110 150h70l-8-26h-54z" fill="#ff7a2f"/><path d="M200 150h70l-8-26h-54z" fill="#5aa8ff"/>')},
{myInit:()=>({}),init(){return{bk:[{x:110},{x:250}],it:[],sc:[0,0],sp:.5,time:60}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x}if(t==='up')my.on=false},unpack:mg,
 step(s,dt,ins){s.time-=dt;for(let p=0;p<2;p++){const i=ins[p],b=s.bk[p];if(i.x!=null){const dx=cl(i.x,30,W-30)-b.x;b.x+=Math.sign(dx)*Math.min(Math.abs(dx),340*dt)}}
  s.sp-=dt;if(s.sp<=0){s.sp=.55+Math.random()*.4;s.it.push({x:20+Math.random()*(W-40),y:-10,v:110+Math.random()*80,b:Math.random()<.22})}
  const keep=[];for(const q of s.it){q.y+=q.v*dt;let got=false;for(let p=0;p<2&&!got;p++){const b=s.bk[p];if(q.y>H-52&&q.y<H-24&&Math.abs(q.x-b.x)<36){got=true;s.sc[p]+=q.b?-2:1;SH.tone(q.b?150:800,.1,q.b?'sawtooth':'sine',.06)}}if(!got&&q.y<H+10)keep.push(q)}s.it=keep;
  for(let p=0;p<2;p++)if(s.sc[p]>=GOAL)return p;if(s.time<=0)return s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;return null},
 paint(c,s){for(let i=0;i<20;i++)circ(c,(i*73)%360,(i*41)%500,1.2,'rgba(255,255,255,.4)');for(const q of s.it){if(q.b){circ(c,q.x,q.y,11,'#222');circ(c,q.x,q.y,11,'#ff4d6d',2);c.strokeStyle='#ffd23f';c.beginPath();c.moveTo(q.x,q.y-11);c.lineTo(q.x+5,q.y-17);c.stroke()}else{c.fillStyle='#ffd23f';c.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?5:11;c[k?'lineTo':'moveTo'](q.x+Math.cos(a)*r,q.y+Math.sin(a)*r)}c.fill()}}
  for(let p=0;p<2;p++){const b=s.bk[p];c.fillStyle=C[p];c.beginPath();c.moveTo(b.x-34,H-52);c.lineTo(b.x+34,H-52);c.lineTo(b.x+26,H-22);c.lineTo(b.x-26,H-22);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke()}},
 hud:(c,s,o)=>{sc2(c,s.sc[o.me],s.sc[1-o.me],o,60);o.txt('Noch '+Math.max(0,Math.ceil(s.time))+' s',180,84,14,'rgba(255,255,255,.55)')},label:s=>s.sc[0]+' : '+s.sc[1]+' Punkte'})}

/* 4) Sternenpiste */
{const LEN=3300,LW=170;
rt({id:'piste',name:'Sternenpiste',color:'#5ad1ff',h:520,
 desc:'Ein Raumschiff-Rennen durch ein Asteroidenfeld, jeder in seiner Bahn, beide mit denselben Hindernissen. Wer zuerst im Ziel ist, gewinnt.',help:'Fahre mit dem Finger (oder der Maus) nach links und rechts, um den Asteroiden auszuweichen. Dein Schiff fliegt von allein nach oben. Ein Treffer bremst dich kurz. Beide haben die gleiche Strecke. Wer zuerst die Ziellinie erreicht, gewinnt.',
 art:ART('#07102e','<rect x="40" y="10" width="110" height="160" fill="#0e1c4a"/><rect x="170" y="10" width="110" height="160" fill="#0e1c4a"/><circle cx="80" cy="60" r="16" fill="#777"/><circle cx="215" cy="60" r="16" fill="#777"/><path d="M100 150l-12 18h24z" fill="#ff7a2f"/><path d="M230 120l-12 18h24z" fill="#5aa8ff"/>')},
{myInit:()=>({}),init(rnd){const ob=[];for(let y=300;y<LEN-100;y+=70+Math.floor(rnd()*60)){ob.push([20+Math.floor(rnd()*(LW-40)),y,12+Math.floor(rnd()*14)]);if(rnd()<.35)ob.push([20+Math.floor(rnd()*(LW-40)),y+25,10])}return{ob,sh:[{x:LW/2,y:0,sl:0},{x:LW/2,y:0,sl:0}]}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x/360*LW}if(t==='up')my.on=false},pack:s=>({sh:s.sh}),unpack:mg,
 step(s,dt,ins){for(let p=0;p<2;p++){const q=s.sh[p],i=ins[p];if(i.x!=null){const dx=cl(i.x,12,LW-12)-q.x;q.x+=Math.sign(dx)*Math.min(Math.abs(dx),230*dt)}q.sl=Math.max(0,q.sl-dt);q.y+=(q.sl>0?55:150)*dt;
   if(!q.sl)for(const o of s.ob)if(Math.abs(o[1]-q.y)<o[2]+10&&Math.hypot(o[0]-q.x,o[1]-q.y)<o[2]+9){q.sl=1;SH.tone(160,.2,'sawtooth',.07);break}
   if(q.y>=LEN)return p}return null},
 paint(c,s,o){for(let p=0;p<2;p++){const x0=p*180+5,q=s.sh[p];c.save();c.beginPath();c.rect(x0,76,LW,430);c.clip();c.fillStyle='#0b1844';c.fillRect(x0,76,LW,430);const by=440;
   for(let i=0;i<14;i++)circ(c,x0+(i*53)%LW,((i*79-q.y*.4)%430+430)%430+76,1.2,'rgba(255,255,255,.4)');
   for(const a of s.ob){const y=by-(a[1]-q.y);if(y<60||y>520)continue;circ(c,x0+a[0],y,a[2],'#7a7a8a');circ(c,x0+a[0]-a[2]*.3,y-a[2]*.3,a[2]*.35,'#8e8e9e')}
   const fy=by-(LEN-q.y);if(fy>60&&fy<520){c.fillStyle='#fff';for(let i=0;i<10;i++)if(i%2===0)c.fillRect(x0+i*17,fy-5,17,10)}
   c.fillStyle=C[p];c.globalAlpha=q.sl>0&&Math.floor(o.t*12)%2?.4:1;c.beginPath();c.moveTo(x0+q.x,by-14);c.lineTo(x0+q.x+11,by+12);c.lineTo(x0+q.x,by+6);c.lineTo(x0+q.x-11,by+12);c.closePath();c.fill();c.globalAlpha=1;c.restore();c.strokeStyle=C[p];c.lineWidth=3;c.strokeRect(x0,76,LW,430)}},
 hud:(c,s,o)=>{for(let p=0;p<2;p++)o.txt((p===o.me?'Du ':'Gegner ')+Math.min(100,Math.floor(s.sh[p].y/LEN*100))+' %',p*180+90,62,16,o.C[p])},label:()=>'Zuerst im Ziel'})}

/* 5) Zielscheiben-Duell */
{const W=360,H=470,TT=40;
const spawn=(s)=>{const row=Math.floor(Math.random()*3),dir=Math.random()<.5?1:-1;s.tg.push({x:dir>0?-30:W+30,y:130+row*95,vx:dir*(70+Math.random()*90),r:24-row*2,d:Math.random()<.22})};
rt({id:'scheibe',name:'Zielscheiben-Duell',color:'#ff6b6b',h:480,
 desc:'Zielscheiben flitzen über den Schießstand. Wer sie schneller trifft, bekommt die Punkte. Aber nicht auf die grünen Freunde schießen!',help:'Tippe genau auf eine rote Zielscheibe, um sie zu treffen: +1 Punkt für dich, wenn du schneller bist als der andere. Grüne Scheiben mit Gesicht sind Freunde, wer sie trifft, verliert 2 Punkte. Nach 40 Sekunden gewinnt, wer mehr Punkte hat. Hier zählt genaues Zielen, nicht schnelles Tippen auf gut Glück!',
 art:ART('#2a0f0f','<circle cx="100" cy="90" r="34" fill="#fff"/><circle cx="100" cy="90" r="24" fill="#e33"/><circle cx="100" cy="90" r="12" fill="#fff"/><circle cx="210" cy="60" r="26" fill="#2fd27a"/><circle cx="200" cy="55" r="3"/><circle cx="220" cy="55" r="3"/><path d="M200 70q10 8 20 0" stroke="#000" fill="none" stroke-width="3"/><path d="M130 100l50-40" stroke="#ffd23f" stroke-width="3" stroke-dasharray="5 5"/>')},
{myInit:()=>({}),init(){const s={tg:[],sc:[0,0],time:TT,sp:0,fl:[]};return s},
 pointer(t,p){return t==='down'?{x:p.x,y:p.y}:null},unpack:mg,
 event(s,p,ev){for(let i=s.tg.length-1;i>=0;i--){const q=s.tg[i];if(Math.hypot(ev.x-q.x,ev.y-q.y)<q.r+4){s.sc[p]+=q.d?-2:1;s.fl.push({x:q.x,y:q.y,p,t:.5,d:q.d});s.tg.splice(i,1);SH.tone(q.d?150:900,.1,q.d?'sawtooth':'triangle',.07);return}}},
 step(s,dt){s.time-=dt;s.sp-=dt;if(s.sp<=0&&s.tg.length<7){s.sp=.5+Math.random()*.5;spawn(s)}s.tg.forEach(q=>q.x+=q.vx*dt);s.tg=s.tg.filter(q=>q.x>-50&&q.x<W+50);s.fl.forEach(f=>f.t-=dt);s.fl=s.fl.filter(f=>f.t>0);
  if(s.time<=0)return s.sc[0]===s.sc[1]?-1:s.sc[0]>s.sc[1]?0:1;return null},
 paint(c,s){for(let r=0;r<3;r++){rr(c,0,150+r*95,W,6,3,'rgba(255,255,255,.12)')}
  for(const q of s.tg){if(q.d){circ(c,q.x,q.y,q.r,'#2fd27a');circ(c,q.x,q.y,q.r,'#fff',2);circ(c,q.x-7,q.y-4,3,'#000');circ(c,q.x+7,q.y-4,3,'#000');c.strokeStyle='#000';c.lineWidth=2.5;c.beginPath();c.arc(q.x,q.y+3,8,.2,2.9);c.stroke()}else{circ(c,q.x,q.y,q.r,'#fff');circ(c,q.x,q.y,q.r*.7,'#e33');circ(c,q.x,q.y,q.r*.35,'#fff')}}
  for(const f of s.fl){c.globalAlpha=f.t*2;circ(c,f.x,f.y,28*(1.5-f.t),C[f.p],4);c.globalAlpha=1}},
 hud:(c,s,o)=>{sc2(c,s.sc[o.me],s.sc[1-o.me],o,60);o.txt('Noch '+Math.max(0,Math.ceil(s.time))+' s',180,84,14,'rgba(255,255,255,.55)')},label:s=>s.sc[0]+' : '+s.sc[1]+' Punkte'})}

/* 6) Panzer-Arena */
{const W=360,H=470,OB=[[90,170,70,22],[200,170,70,22],[150,290,60,22],[40,330,50,22],[270,330,50,22]];
const inOb=(x,y,m)=>OB.some(o=>x>o[0]-m&&x<o[0]+o[2]+m&&y>o[1]-m&&y<o[1]+o[3]+m);
rt({id:'panzer',name:'Panzer-Arena',color:'#8bbf4a',h:480,
 desc:'Zwei Panzer in einer Arena mit Mauern. Dein Rohr zielt von allein auf den Gegner und schießt. Du fährst und gehst in Deckung!',help:'Halte den Finger (oder die Maus) auf das Spielfeld, dein Panzer fährt dorthin. Das Kanonenrohr zielt automatisch und feuert regelmäßig auf den Gegner. Mauern halten Schüsse auf, nutze sie als Deckung und weiche den Kugeln aus. Wer zuerst fünf Treffer einsteckt, verliert.',
 art:ART('#18260e','<rect x="120" y="70" width="80" height="20" rx="4" fill="#556b3a"/><circle cx="90" cy="130" r="20" fill="#ff7a2f"/><path d="M90 130l36-18" stroke="#ff7a2f" stroke-width="10" stroke-linecap="round"/><circle cx="230" cy="40" r="20" fill="#5aa8ff"/><path d="M230 40l-36 20" stroke="#5aa8ff" stroke-width="10" stroke-linecap="round"/><circle cx="160" cy="90" r="5" fill="#ffd23f"/>')},
{myInit:()=>({}),init(){return{t:[{x:60,y:H-50},{x:300,y:70}],hp:[5,5],ft:[.8,1.2],bl:[]}},pointer:drag,unpack:mg,
 step(s,dt,ins){for(let p=0;p<2;p++){const o=s.t[p],ox=o.x,oy=o.y;moveTo(o,ins[p],120,dt);if(inOb(o.x,o.y,14)){if(!inOb(o.x,oy,14)){o.y=oy}else if(!inOb(ox,o.y,14)){o.x=ox}else{o.x=ox;o.y=oy}}o.x=cl(o.x,16,W-16);o.y=cl(o.y,90,H-16);
   s.ft[p]-=dt;if(s.ft[p]<=0){s.ft[p]=1;const e=s.t[1-p],dx=e.x-o.x,dy=e.y-o.y,d=Math.sqrt(dx*dx+dy*dy)||1;s.bl.push({x:o.x,y:o.y,vx:dx/d*300,vy:dy/d*300,o:p})}}
  const keep=[];for(const b of s.bl){b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.x<0||b.x>W||b.y<80||b.y>H||inOb(b.x,b.y,0))continue;const e=1-b.o;if(Math.hypot(b.x-s.t[e].x,b.y-s.t[e].y)<17){s.hp[e]--;SH.tone(180,.12,'sawtooth',.06);continue}keep.push(b)}s.bl=keep;
  if(s.hp[0]<=0&&s.hp[1]<=0)return-1;if(s.hp[0]<=0)return 1;if(s.hp[1]<=0)return 0;return null},
 paint(c,s){rr(c,4,84,W-8,H-84+4,10,'#2a3a1a');for(const o of OB){rr(c,o[0],o[1],o[2],o[3],5,'#6b7a52');rr(c,o[0]+3,o[1]+3,o[2]-6,o[3]-6,3,'#7c8c60')}
  for(let p=0;p<2;p++){const q=s.t[p],e=s.t[1-p],dx=e.x-q.x,dy=e.y-q.y,d=Math.sqrt(dx*dx+dy*dy)||1;c.strokeStyle=C[p];c.lineWidth=9;c.lineCap='round';c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x+dx/d*24,q.y+dy/d*24);c.stroke();circ(c,q.x,q.y,15,C[p]);circ(c,q.x,q.y,15,'#fff',2.5)}
  for(const b of s.bl)circ(c,b.x,b.y,4,b.o?'#8fd0ff':'#ffd08f')},
 hud:(c,s,o)=>{for(let h=0;h<5;h++){o.txt(h<s.hp[o.me]?'♥':'♡',12+h*18,H+8,16,h<s.hp[o.me]?'#ff4d6d':'rgba(255,255,255,.4)','left');o.txt(h<s.hp[1-o.me]?'♥':'♡',360-12-(4-h)*18,H+8,16,h<s.hp[1-o.me]?'#5aa8ff':'rgba(255,255,255,.4)','right')}
  o.txt('Du',20,66,16,o.C[o.me],'left');o.txt('Gegner',340,66,16,o.C[1-o.me],'right')},label:s=>s.hp[0]+' : '+s.hp[1]+' Leben'})}

/* 7) Squash-Duell */
{const W=360,H=520,PY=484,PW=72;
rt({id:'squash',name:'Squash-Duell',color:'#2fd2d2',h:520,
 desc:'Ihr spielt abwechselnd gegen dieselbe Wand. Du darfst den Ball nur zurückschlagen, wenn du dran bist. Wer ihn verpasst, verliert ein Leben.',help:'Schiebe deinen Schläger mit dem Finger (oder der Maus) nach links und rechts. Der Ball leuchtet in der Farbe dessen, der als Nächstes schlagen muss. Nur dieser Schläger trifft den Ball. Verpasst du ihn, verlierst du ein Leben (jeder hat 3). Der Ball wird mit jedem Schlag schneller.',
 art:ART('#073030','<rect x="30" y="20" width="260" height="150" rx="10" fill="#0e5050"/><circle cx="150" cy="80" r="10" fill="#ff7a2f"/><rect x="100" y="150" width="60" height="9" rx="4" fill="#ff7a2f"/><rect x="170" y="150" width="60" height="9" rx="4" fill="#5aa8ff"/><path d="M150 80L180 30" stroke="#fff" stroke-dasharray="5 5" stroke-width="3"/>')},
{myInit:()=>({}),init(){return{pd:[{x:120},{x:240}],bl:{x:180,y:300,vx:70,vy:-230},t:0,lv:[3,3],pause:1,hits:0}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x}if(t==='up')my.on=false},unpack:mg,
 step(s,dt,ins){for(let p=0;p<2;p++){const d=s.pd[p],i=ins[p];if(i.x!=null){const dx=cl(i.x,PW/2,W-PW/2)-d.x;d.x+=Math.sign(dx)*Math.min(Math.abs(dx),620*dt)}}
  if(s.pause>0){s.pause-=dt;return null}const b=s.bl;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.x<10){b.x=10;b.vx=Math.abs(b.vx)}if(b.x>W-10){b.x=W-10;b.vx=-Math.abs(b.vx)}if(b.y<96){b.y=96;b.vy=Math.abs(b.vy)}
  const pd=s.pd[s.t];if(b.vy>0&&b.y>=PY-12&&b.y<PY+10&&Math.abs(b.x-pd.x)<PW/2+8){const sp=Math.min(560,Math.sqrt(b.vx*b.vx+b.vy*b.vy)*1.04);b.vx=cl((b.x-pd.x)*6,-sp*.8,sp*.8);b.vy=-Math.sqrt(Math.max(sp*sp-b.vx*b.vx,80*80));b.y=PY-13;s.t=1-s.t;s.hits++;SH.tone(520+s.hits*10,.05,'square',.05)}
  if(b.y>H+10){s.lv[s.t]--;SH.tone(160,.3,'sawtooth',.08);if(s.lv[s.t]<=0)return 1-s.t;s.bl={x:180,y:300,vx:(Math.random()-.5)*160,vy:-230};s.pause=1.2}return null},
 paint(c,s,o){rr(c,6,92,W-12,H-96,10,'#0e5050');c.fillStyle='rgba(255,255,255,.12)';c.fillRect(6,92,W-12,6);
  for(let p=0;p<2;p++){const d=s.pd[p];c.globalAlpha=s.t===p?1:.55;rr(c,d.x-PW/2,PY,PW,12,6,C[p]);if(s.t===p)rr(c,d.x-PW/2,PY,PW,12,6,'rgba(255,255,255,.25)');c.globalAlpha=1}
  circ(c,s.bl.x,s.bl.y,10,C[s.t]);circ(c,s.bl.x,s.bl.y,10,'#fff',2.5)},
 hud:(c,s,o)=>{const m=o.me;for(let h=0;h<3;h++){o.txt(h<s.lv[m]?'♥':'♡',14+h*20,H-12,18,h<s.lv[m]?'#ff4d6d':'rgba(255,255,255,.4)','left');o.txt(h<s.lv[1-m]?'♥':'♡',346-(2-h)*20,H-12,18,h<s.lv[1-m]?'#ff4d6d':'rgba(255,255,255,.4)','right')}o.txt(s.t===m?'Du bist dran mit Schlagen!':'Gegner schlägt als Nächster',180,76,16,s.t===m?o.C[m]:'rgba(255,255,255,.7)');o.txt('Du',20,48,16,o.C[m],'left')},label:s=>s.lv[0]+' : '+s.lv[1]+' Leben'})}
}
