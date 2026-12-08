/* Zu zweit, Etappe 3: Arcade-Duelle in Echtzeit (Gastgeber rechnet, Gast steuert). Gesteuert wird durch Ziehen oder wenige Tipper, kein Dauertippen. */
{
const mk=SH.duo.mk,ART=SH.duo.ART,C=['#ff7a2f','#5aa8ff'];
const circ=(c,x,y,r,col,ring)=>{c.beginPath();c.arc(x,y,r,0,7);if(ring){c.strokeStyle=col;c.lineWidth=ring;c.stroke()}else{c.fillStyle=col;c.fill()}};
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()}
const cl=(v,a,b)=>v<a?a:v>b?b:v;
function rtGame(def,spec){mk(def,g=>{let host=true,st,my,peerIn,over=true,cd=0,sendT=0;const W=g.W,H=g.H;
 const strip=o=>{const r=Object.assign({},o);delete r.k;return r};
 const reset=()=>{st=spec.init(g.S.rnd());my=spec.myInit?spec.myInit():{};peerIn=spec.myInit?spec.myInit():{};cd=2.4;sendT=0;over=false};
 const wp=e=>{const p=g.s.pos(e);return spec.flip&&!host?{x:W-p.x,y:H-p.y}:p};
 const emit=ev=>{if(!ev)return;if(host)spec.event&&spec.event(st,0,ev);else g.S.send('v',ev)};
 for(const t of['down','move','up']){g.s.el.addEventListener('pointer'+t,e=>{if(e.target.closest('.ov')||g.S.mode!=='play'||over)return;if(t==='down'&&e.target.setPointerCapture)try{g.s.cv.setPointerCapture(e.pointerId)}catch(x){}emit(spec.pointer&&spec.pointer(t,wp(e),host?0:1,my,st))})}
 g.s.el.addEventListener('pointercancel',()=>{});
 g.key=(e,d)=>{if(g.S.mode!=='play'||over)return;const ev=spec.key&&spec.key(e.code,d,host?0:1,my);if(ev!==undefined){e.preventDefault&&e.preventDefault();emit(ev)}};
 function fin(r){if(over)return;over=true;if(r<0)g.tie(spec.label?spec.label(st,r):'');else g.end(r===(host?0:1),spec.label?spec.label(st,r):'',700)}
 g.upd(dt=>{if(g.S.mode!=='play'||over)return;if(cd>0){cd-=dt;if(cd<=0&&spec.go)spec.go(st);return}
  if(host){const r=spec.step(st,Math.min(dt,.05),[my,peerIn]);sendT-=dt;const done=r!=null;if(sendT<=0||done){sendT=.033;g.S.send('s',spec.pack?spec.pack(st):st)}if(done){g.S.send('e',{w:r,l:spec.label?spec.label(st,r):''});fin(r)}}
  else{sendT-=dt;if(sendT<=0){sendT=.05;g.S.send('i',my)}}});
 g.draw(t=>{const c=g.c;c.fillStyle='#14183a';c.fillRect(0,0,W,H);c.save();if(spec.flip&&!host){c.translate(W,H);c.scale(-1,-1)}spec.paint(c,st,{t,host,me:host?0:1,C});c.restore();
  const me=host?0:1;spec.hud&&spec.hud(c,st,{me,txt:g.txt,C,host});
  if(!over&&g.S.mode==='play'&&cd>0){c.fillStyle='rgba(10,10,40,.55)';c.fillRect(0,H/2-70,W,140);g.txt(Math.ceil(cd)+'',W/2,H/2+20,64,'#fff');g.txt('Du bist '+(me?'Blau':'Orange'),W/2,H/2+52,16,C[me])}});
 reset();over=true;
 return{onStart(h,d,re){host=h;reset()},
  onMsg(o){if(o.k==='s'&&!host){if(spec.unpack)spec.unpack(st,o);else st=strip(o)}
   else if(o.k==='i'&&host)peerIn=strip(o);else if(o.k==='v'&&host)spec.event&&spec.event(st,1,strip(o));
   else if(o.k==='e'&&!host&&!over){st.endLabel=o.l;fin(o.w)}},
  onLeave(){over=true}}})}
SH.duo.rtGame=rtGame;
const sc2=(c,st,o)=>{o.txt('Du '+st.sc[o.me]+'  :  '+st.sc[1-o.me]+' Gegner',180,92,18,'rgba(255,255,255,.7)')};

/* 1) Eishockey-Funke */
{const W=360,H=520,GL=120,GR=240;
rtGame({id:'hockey',name:'Eishockey-Funke',color:'#5ad1ff',h:520,
 desc:'Air-Hockey: Schiebe deinen Schläger mit dem Finger und schieße den Puck ins gegnerische Tor. Wer zuerst 5 Tore hat, gewinnt.',help:'Fahre mit dem Finger (oder der Maus) über deine Spielfeldhälfte, dein Schläger folgt dir. Schlage den Puck in das Tor oben. Wer zuerst 5 Tore schießt, gewinnt.',
 art:ART('#0b3150','<rect x="60" y="14" width="200" height="152" rx="18" fill="#164a78"/><path d="M60 90h200" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><circle cx="160" cy="90" r="22" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="3"/><circle cx="130" cy="125" r="16" fill="#ff7a2f"/><circle cx="185" cy="60" r="8" fill="#fff"/><rect x="120" y="12" width="80" height="6" fill="#ff4d6d"/>'),flip:true},
{flip:true,myInit:()=>({x:180,y:470}),
 init(){return{pk:{x:180,y:260,vx:0,vy:0},pd:[{x:180,y:470,vx:0,vy:0},{x:180,y:50,vx:0,vy:0}],sc:[0,0],pause:1.2,srv:1}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x;my.y=p.y}if(t==='up')my.on=false},
 step(s,dt,ins){for(let p=0;p<2;p++){const d=s.pd[p],i=ins[p];let tx=i.x==null?d.x:i.x,ty=i.y==null?d.y:i.y;tx=cl(tx,26,W-26);ty=p===0?cl(ty,H/2+28,H-26):cl(ty,26,H/2-28);const dx=tx-d.x,dy=ty-d.y,l=Math.sqrt(dx*dx+dy*dy),m=Math.min(l,900*dt);if(l>.01){const nx=d.x+dx/l*m,ny=d.y+dy/l*m;d.vx=(nx-d.x)/dt;d.vy=(ny-d.y)/dt;d.x=nx;d.y=ny}else{d.vx=d.vy=0}}
  const k=s.pk;if(s.pause>0){s.pause-=dt;if(s.pause<=0){k.vy=s.srv*170;k.vx=(Math.random()-.5)*80}return null}
  for(let n=0;n<4;n++){const h=dt/4;k.x+=k.vx*h;k.y+=k.vy*h;
   if(k.x<12){k.x=12;k.vx=Math.abs(k.vx)*.92}if(k.x>W-12){k.x=W-12;k.vx=-Math.abs(k.vx)*.92}
   const inG=k.x>GL&&k.x<GR;
   if(k.y<12){if(inG){return goal(s,0)}k.y=12;k.vy=Math.abs(k.vy)*.92}
   if(k.y>H-12){if(inG){return goal(s,1)}k.y=H-12;k.vy=-Math.abs(k.vy)*.92}
   for(const d of s.pd){const dx=k.x-d.x,dy=k.y-d.y,dd=dx*dx+dy*dy;if(dd<36*36&&dd>.01){const D=Math.sqrt(dd),nx=dx/D,ny=dy/D;k.x=d.x+nx*36;k.y=d.y+ny*36;const rv=(k.vx-d.vx)*nx+(k.vy-d.vy)*ny;if(rv<0){k.vx-=1.9*rv*nx;k.vy-=1.9*rv*ny}const sp=Math.sqrt(k.vx*k.vx+k.vy*k.vy);if(sp>720){k.vx*=720/sp;k.vy*=720/sp}}}}
  const f=1-.35*dt;k.vx*=f;k.vy*=f;return null},
 paint(c,s,o){rr(c,6,6,W-12,H-12,22,'#164a78');c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.beginPath();c.moveTo(10,H/2);c.lineTo(W-10,H/2);c.stroke();circ(c,W/2,H/2,48,'rgba(255,255,255,.35)',3);
  c.fillStyle='#ff4d6d';c.fillRect(GL,3,GR-GL,7);c.fillRect(GL,H-10,GR-GL,7);
  for(let p=0;p<2;p++){circ(c,s.pd[p].x,s.pd[p].y,24,C[p]);circ(c,s.pd[p].x,s.pd[p].y,24,'#fff',3);circ(c,s.pd[p].x,s.pd[p].y,10,'rgba(255,255,255,.4)')}
  circ(c,s.pk.x,s.pk.y,12,'#fff');circ(c,s.pk.x,s.pk.y,12,'#222',2)},
 hud(c,s,o){o.txt(s.sc[o.me]+'',24,H/2+34,34,'rgba(255,255,255,.35)','left');o.txt(s.sc[1-o.me]+'',24,H/2-8,34,'rgba(255,255,255,.35)','left')},
 label:s=>s.sc[0]+' : '+s.sc[1]+' Tore'});
function goal(s,p){s.sc[p]++;SH.tone(p?200:800,.25,'triangle',.08);s.pk={x:W/2,y:H/2,vx:0,vy:0};s.pause=1.3;s.srv=p?-1:1;return s.sc[p]>=5?p:null}}

/* 2) Lichtspur (Tron) */
{const N=36,CS=10,Y0=70,TICK=.085;
rtGame({id:'licht',name:'Lichtspur',color:'#25e6d1',h:465,
 desc:'Zwei Lichtmotorräder hinterlassen eine leuchtende Spur. Wer gegen eine Spur oder die Wand fährt, verliert.',help:'Tippe auf die linke Bildschirmhälfte für eine Linkskurve, auf die rechte für eine Rechtskurve (oder Pfeiltasten / A und D). Das geht auch mit nur wenigen Tippern. Sperre den Gegner mit deiner Spur ein!',
 art:ART('#07182b','<path d="M60 130h120V60h80" stroke="#ff7a2f" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M260 150V100h-60" stroke="#5aa8ff" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="260" cy="60" r="8" fill="#fff"/>')},
{init(){const gr=new Array(N*N).fill(-1);gr[18*N+5]=0;gr[18*N+30]=1;return{gr,pos:[{x:5,y:18,d:0},{x:30,y:18,d:2}],q:[[],[]],acc:0,nw:[],dead:[false,false]}},
 pointer(t,p,me){return t==='down'?{t:p.x<W2()/2?-1:1}:null},
 key(code,d,me){if(!d)return;if(code==='ArrowLeft'||code==='KeyA')return{t:-1};if(code==='ArrowRight'||code==='KeyD')return{t:1}},
 event(s,p,ev){if(s.q[p].length<2)s.q[p].push(ev.t)},
 step(s,dt){s.acc+=dt;if(s.acc<TICK)return null;s.acc-=TICK;const np=[];
  for(let p=0;p<2;p++){const q=s.q[p].shift();if(q)s.pos[p].d=(s.pos[p].d+q+4)%4;const d=s.pos[p].d;np.push({x:s.pos[p].x+(d===0?1:d===2?-1:0),y:s.pos[p].y+(d===1?1:d===3?-1:0),d})}
  for(let p=0;p<2;p++){const q=np[p];if(q.x<0||q.y<0||q.x>=N||q.y>=N||s.gr[q.y*N+q.x]>=0)s.dead[p]=true}
  if(np[0].x===np[1].x&&np[0].y===np[1].y)s.dead[0]=s.dead[1]=true;
  for(let p=0;p<2;p++)if(!s.dead[p]){s.gr[np[p].y*N+np[p].x]=p;s.nw.push(np[p].x,np[p].y,p);s.pos[p]=np[p]}
  if(s.dead[0]&&s.dead[1])return-1;if(s.dead[0])return 1;if(s.dead[1])return 0;return null},
 pack(s){const o={pos:s.pos,nw:s.nw,dead:s.dead};s.nw=[];return o},
 unpack(s,o){for(let i=0;i<o.nw.length;i+=3)s.gr[o.nw[i+1]*N+o.nw[i]]=o.nw[i+2];s.pos=o.pos;s.dead=o.dead},
 paint(c,s){rr(c,0,Y0-4,N*CS,N*CS+8,6,'#0d2740');for(let i=0;i<N*N;i++){const v=s.gr[i];if(v>=0){c.fillStyle=C[v];c.globalAlpha=.8;c.fillRect((i%N)*CS+.5,Y0+Math.floor(i/N)*CS+.5,CS-1,CS-1);c.globalAlpha=1}}
  for(let p=0;p<2;p++)circ(c,s.pos[p].x*CS+CS/2,Y0+s.pos[p].y*CS+CS/2,s.dead[p]?3:CS*.75,s.dead[p]?'#888':'#fff')},
 hud(c,s,o){o.txt('Du bist '+(o.me?'Blau':'Orange')+' · links/rechts tippen = lenken',180,Y0+N*CS+24,14,o.C[o.me])},
 label:()=>'Lichtspur'});
const W2=()=>360}

/* 3) Sumo-Funken */
{const W=360,H=520,CX=180,CY=270,R=150;
rtGame({id:'sumo',name:'Sumo-Funken',color:'#ff6b6b',h:520,
 desc:'Schiebe den Gegner aus der Arena! Du steuerst deine Kugel mit dem Finger. Wer zuerst 3 Runden gewinnt, siegt.',help:'Halte den Finger auf das Spielfeld, deine Kugel rollt dorthin. Rempel den Gegner so, dass er aus der runden Arena fällt. Wer zuerst drei Runden gewinnt, hat gewonnen.',
 art:ART('#2b1a3a','<circle cx="160" cy="90" r="72" fill="#3d2a55" stroke="#fff" stroke-opacity=".4" stroke-width="4"/><circle cx="125" cy="90" r="24" fill="#ff7a2f"/><circle cx="195" cy="90" r="24" fill="#5aa8ff"/><path d="M148 90h-4M176 90h-4" stroke="#fff" stroke-width="4"/>')},
{myInit:()=>({}),
 init(){return{b:[{x:CX-70,y:CY,vx:0,vy:0},{x:CX+70,y:CY,vx:0,vy:0}],sc:[0,0],pause:1}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x;my.y=p.y}if(t==='up')my.on=false},
 step(s,dt,ins){if(s.pause>0){s.pause-=dt;if(s.pause<=0)s.b=[{x:CX-70,y:CY,vx:0,vy:0},{x:CX+70,y:CY,vx:0,vy:0}];return null}
  for(let p=0;p<2;p++){const b=s.b[p],i=ins[p];if(i.on&&i.x!=null){const dx=i.x-b.x,dy=i.y-b.y,d=Math.sqrt(dx*dx+dy*dy)||1,a=Math.min(1,d/70)*620;b.vx+=dx/d*a*dt;b.vy+=dy/d*a*dt}
   const f=1-1.3*dt;b.vx*=f;b.vy*=f;const sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);if(sp>330){b.vx*=330/sp;b.vy*=330/sp}b.x+=b.vx*dt;b.y+=b.vy*dt}
  const a=s.b[0],b=s.b[1],dx=b.x-a.x,dy=b.y-a.y,dd=dx*dx+dy*dy;if(dd<44*44&&dd>.01){const d=Math.sqrt(dd),nx=dx/d,ny=dy/d,ov=(44-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;const rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){const j=-1.0*(1+.9)*rv/2*1.0;a.vx-=j*nx;a.vy-=j*ny;b.vx+=j*nx;b.vy+=j*ny}}
  for(let p=0;p<2;p++){const q=s.b[p];if((q.x-CX)*(q.x-CX)+(q.y-CY)*(q.y-CY)>(R+8)*(R+8)){const w=1-p;s.sc[w]++;SH.tone(w?300:700,.3,'triangle',.08);s.pause=1.4;return s.sc[w]>=3?w:null}}return null},
 paint(c,s){circ(c,CX,CY,R+14,'#1c1230');circ(c,CX,CY,R,'#3d2a55');circ(c,CX,CY,R,'rgba(255,255,255,.4)',4);circ(c,CX,CY,R-50,'rgba(255,255,255,.08)',2);
  for(let p=0;p<2;p++){circ(c,s.b[p].x,s.b[p].y,22,C[p]);circ(c,s.b[p].x,s.b[p].y,22,'#fff',3);circ(c,s.b[p].x-6,s.b[p].y-5,4,'#fff');circ(c,s.b[p].x+6,s.b[p].y-5,4,'#fff')}},
 hud:sc2,label:s=>s.sc[0]+' : '+s.sc[1]+' Runden'})}

/* 4) Wurm-Duell */
{const NX=22,NY=24,CS=16,X0=4,Y0=76,TICK=.13;const dv=[[1,0],[0,1],[-1,0],[0,-1]];
rtGame({id:'wurm2',name:'Wurm-Duell',color:'#9bde3a',h:480,
 desc:'Zwei hungrige Würmer in einer Arena. Sammle Äpfel, werde länger und bringe den Gegner zum Crash!',help:'Tippe auf die linke Bildschirmhälfte für eine Linkskurve, auf die rechte für eine Rechtskurve (oder Pfeiltasten / A und D). Äpfel machen dich länger. Wer gegen eine Wand oder einen Wurm fährt, verliert. Nach 90 Sekunden gewinnt der längere Wurm.',
 art:ART('#16331a','<path d="M60 130h110v-60h70" stroke="#ff7a2f" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M60 40h70v30" stroke="#5aa8ff" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="250" cy="130" r="10" fill="#ff4d4d"/>')},
{init(){const s={sn:[[{x:4,y:12},{x:3,y:12},{x:2,y:12}],[{x:17,y:12},{x:18,y:12},{x:19,y:12}]],d:[0,2],q:[[],[]],acc:0,food:[],t:0,dead:[false,false]};for(let i=0;i<3;i++)feed(s);return s},
 pointer(t,p){return t==='down'?{t:p.x<180?-1:1}:null},
 key(code,d){if(!d)return;if(code==='ArrowLeft'||code==='KeyA')return{t:-1};if(code==='ArrowRight'||code==='KeyD')return{t:1}},
 event(s,p,ev){if(s.q[p].length<2)s.q[p].push(ev.t)},
 step(s,dt){s.t+=dt;s.acc+=dt;if(s.acc<TICK)return null;s.acc-=TICK;const nh=[];
  for(let p=0;p<2;p++){const q=s.q[p].shift();if(q)s.d[p]=(s.d[p]+q+4)%4;const h=s.sn[p][0];nh.push({x:h.x+dv[s.d[p]][0],y:h.y+dv[s.d[p]][1]})}
  const ate=[false,false];for(let p=0;p<2;p++){const i=s.food.findIndex(f=>f.x===nh[p].x&&f.y===nh[p].y);if(i>=0){ate[p]=true;s.food.splice(i,1)}}
  for(let p=0;p<2;p++){if(!ate[p])s.sn[p].pop()}
  for(let p=0;p<2;p++){const h=nh[p];if(h.x<0||h.y<0||h.x>=NX||h.y>=NY)s.dead[p]=true;for(let o=0;o<2;o++)if(s.sn[o].some(c=>c.x===h.x&&c.y===h.y))s.dead[p]=true}
  if(nh[0].x===nh[1].x&&nh[0].y===nh[1].y)s.dead[0]=s.dead[1]=true;
  for(let p=0;p<2;p++)s.sn[p].unshift(nh[p]);
  for(let p=0;p<2;p++)if(ate[p])feed(s);
  if(s.dead[0]&&s.dead[1])return-1;if(s.dead[0])return 1;if(s.dead[1])return 0;
  if(s.t>90){const a=s.sn[0].length,b=s.sn[1].length;return a===b?-1:a>b?0:1}return null},
 paint(c,s,o){rr(c,X0-3,Y0-3,NX*CS+6,NY*CS+6,8,'#0f2a14');for(const f of s.food){circ(c,X0+f.x*CS+CS/2,Y0+f.y*CS+CS/2,6,'#ff4d4d');c.fillStyle='#3f9';c.fillRect(X0+f.x*CS+CS/2-1,Y0+f.y*CS+2,2,4)}
  for(let p=0;p<2;p++)s.sn[p].forEach((q,i)=>{c.globalAlpha=s.dead[p]?.4:1;rr(c,X0+q.x*CS+1,Y0+q.y*CS+1,CS-2,CS-2,i?4:7,i?C[p]:'#fff');if(!i)circ(c,X0+q.x*CS+CS/2,Y0+q.y*CS+CS/2,4,C[p]);c.globalAlpha=1})},
 hud(c,s,o){o.txt('Du '+s.sn[o.me].length+' lang · Gegner '+s.sn[1-o.me].length,180,Y0+NY*CS+22,15,o.C[o.me])},
 label:s=>s.sn[0].length+' : '+s.sn[1].length+' lang'});
function feed(s){for(let k=0;k<60;k++){const x=Math.floor(Math.random()*NX),y=Math.floor(Math.random()*NY);if(!s.sn.some(a=>a.some(c=>c.x===x&&c.y===y))&&!s.food.some(f=>f.x===x&&f.y===y)){s.food.push({x,y});return}}}}

/* 5) Raumkampf */
{const W=360,H=520;
rtGame({id:'raum',name:'Raumkampf',color:'#8a7dff',h:520,
 desc:'Zwei Raumschiffe schießen automatisch. Du steuerst nur, weichst aus und nutzt die Asteroiden als Deckung.',help:'Fahre mit dem Finger (oder der Maus) nach links und rechts, dein Schiff folgt. Geschossen wird von allein. Die Asteroiden in der Mitte fangen Schüsse ab. Wer zuerst fünf Treffer einsteckt, verliert.',
 art:ART('#0b0b2e','<path d="M160 150l-18 20h36z" fill="#ff7a2f"/><path d="M160 30l-18-20h36z" fill="#5aa8ff"/><circle cx="130" cy="90" r="16" fill="#777"/><circle cx="200" cy="90" r="12" fill="#888"/><path d="M160 130v-30M160 50v30" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>'),flip:true},
{flip:true,myInit:()=>({x:180}),
 init(){return{sh:[{x:180},{x:180}],hp:[5,5],ft:[.6,.6],bl:[],rk:[{x:90,v:60,r:26},{x:270,v:-75,r:20}],stars:Array.from({length:30},(_,i)=>[(i*97)%360,(i*53)%520,1+i%3])}},
 pointer(t,p,me,my){if(t==='down'||t==='move'&&my.on){my.on=true;my.x=p.x}if(t==='up')my.on=false},
 step(s,dt,ins){for(let p=0;p<2;p++){const tx=cl(ins[p].x==null?s.sh[p].x:ins[p].x,24,W-24),dx=tx-s.sh[p].x;s.sh[p].x+=Math.sign(dx)*Math.min(Math.abs(dx),300*dt);s.ft[p]-=dt;if(s.ft[p]<=0){s.ft[p]=.55;s.bl.push({x:s.sh[p].x,y:p?66:H-66,vy:p?330:-330,o:p})}}
  for(const r of s.rk){r.x+=r.v*dt;if(r.x<r.r){r.x=r.r;r.v=-r.v}if(r.x>W-r.r){r.x=W-r.r;r.v=-r.v}}
  const keep=[];for(const b of s.bl){b.y+=b.vy*dt;if(b.y<0||b.y>H)continue;if(s.rk.some(r=>(b.x-r.x)*(b.x-r.x)+(b.y-H/2)*(b.y-H/2)<r.r*r.r))continue;const e=1-b.o,ey=e?40:H-40;if(Math.abs(b.x-s.sh[e].x)<24&&Math.abs(b.y-ey)<16){s.hp[e]--;SH.tone(180,.12,'sawtooth',.06);continue}keep.push(b)}s.bl=keep;
  if(s.hp[0]<=0&&s.hp[1]<=0)return-1;if(s.hp[0]<=0)return 1;if(s.hp[1]<=0)return 0;return null},
 paint(c,s){for(const q of s.stars)circ(c,q[0],q[1],q[2]*.7,'rgba(255,255,255,.5)');
  for(const r of s.rk){circ(c,r.x,H/2,r.r,'#777');circ(c,r.x-r.r*.3,H/2-r.r*.25,r.r*.22,'#666');circ(c,r.x+r.r*.3,H/2+r.r*.3,r.r*.16,'#666')}
  for(let p=0;p<2;p++){const y=p?40:H-40,d=p?-1:1,x=s.sh[p].x;c.fillStyle=C[p];c.beginPath();c.moveTo(x,y-22*d);c.lineTo(x+22,y+14*d);c.lineTo(x,y+6*d);c.lineTo(x-22,y+14*d);c.closePath();c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}
  for(const b of s.bl)rr(c,b.x-2.5,b.y-8,5,16,3,b.o?'#8fd0ff':'#ffd08f')},
 hud(c,s,o){for(let h=0;h<5;h++){o.txt(h<s.hp[o.me]?'♥':'♡',12+h*18,H-12,16,h<s.hp[o.me]?'#ff4d6d':'rgba(255,255,255,.4)','left');o.txt(h<s.hp[1-o.me]?'♥':'♡',12+h*18,24,16,h<s.hp[1-o.me]?'#ff4d6d':'rgba(255,255,255,.4)','left')}},
 label:s=>s.hp[0]+' : '+s.hp[1]+' Leben'})}
}
