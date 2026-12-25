/* Tischtennis: zwei Spieler an EINEM Gerät (links Orange, rechts Blau). Jeder Punkt zählt 1, wer zuerst 5 hat, gewinnt.
   Die Hintergrundmusik wird komplett im Browser erzeugt (Web Audio), es gibt keine Tondateien. */
{
const COL=['#ff7a2f','#5aa8ff'],DARK=['#b8430c','#1f62b8'],FELD=['#94411a','#1f4a8f'],NAME=['Orange','Blau'],WIN=5;

/* Musik: 16 Takte in Achteln, eigene Melodie. Töne als Halbtöne über C4, null = Pause */
const CHORDS=[[0,4,7],[-5,-1,2],[-3,0,4],[-7,-3,0],[0,4,7],[-7,-3,0],[-5,-1,2],[-5,-1,2],[-3,0,4],[-8,-5,-1],[-7,-3,0],[0,4,7],[-10,-7,-3],[-5,-1,2],[0,4,7],[-5,-1,2]];
const _=null;
const LEAD=[12,_,16,19,_,16,14,_, 11,_,14,19,_,14,11,_, 12,_,9,12,16,_,14,12, 9,_,12,_,17,16,14,_,
 12,_,16,19,_,24,19,_, 21,_,17,_,12,14,17,_, 19,_,14,11,_,14,19,_, 23,21,19,_,14,_,_,_,
 21,_,16,_,12,16,21,_, 19,_,16,11,_,16,19,_, 17,_,12,9,_,12,17,_, 16,14,12,_,7,_,_,_,
 14,_,17,21,_,17,14,_, 11,_,14,17,_,19,17,_, 16,_,12,_,19,_,16,_, 14,11,14,19,_,_,_,_];
function makeMusic(){let on=false,out=null,iv=0,step=0,next=0,bpm=120;
 const hz=n=>261.63*2**(n/12);
 function note(ac,f,t,len,type,vol){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.03)}
 function kick(ac,t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(out);o.start(t);o.stop(t+.2)}
 function hat(ac,t,vol){const b=SH.noise();if(!b)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+.07)}
 function plan(ac,i,t,d){const bar=i>>3,e=i%8,ch=CHORDS[bar];
  if(e===0||e===3||e===4||e===6)note(ac,hz(ch[0]-12),t,d*(e===0?1.4:.9),'triangle',.34);
  note(ac,hz(ch[[0,1,2,1][e%4]]+12),t,d*.8,'triangle',.09);
  const m=LEAD[i];if(m!=null)note(ac,hz(m),t,d*(LEAD[i+1]==null?1.8:.95),'square',.075);
  if(e%4===0)kick(ac,t);hat(ac,t,e%4===2?.16:.05)}
 function tick(){const ac=SH.ac();if(!ac||!out||ac.state!=='running')return;
  if(next<ac.currentTime)next=ac.currentTime+.06;
  while(next<ac.currentTime+.3){const d=30/bpm;plan(ac,step,next,d);next+=d;step=(step+1)%LEAD.length}}
 return{start(b){bpm=b;if(on)return;const ac=SH.ac();if(!ac)return;on=true;next=0;
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4200;out=ac.createGain();out.gain.value=.3;out.connect(lp).connect(ac.destination);out.lp=lp;tick();iv=setInterval(tick,90)},
  tempo(b){bpm=b},rewind(){step=0},
  stop(){if(!on)return;on=false;clearInterval(iv);const o=out,ac=SH.ac();out=null;if(ac){o.gain.setValueAtTime(o.gain.value,ac.currentTime);o.gain.linearRampToValueAtTime(0,ac.currentTime+.2)}setTimeout(()=>{o.disconnect();o.lp.disconnect()},400)}}}

SH.add({id:'tischtennis',name:'Tischtennis',color:'#5aa8ff',cat:'zweit',tag:'Zu zweit · ein Gerät',boards:[],meta:'2 Spieler, 1 Gerät',
 desc:'Tischtennis für zwei an einem Gerät: Orange links, Blau rechts. Wer zuerst 5 Punkte hat, gewinnt. Mit Musik!',
 help:'Legt das iPad quer zwischen euch. <b>Orange</b> spielt links, <b>Blau</b> rechts. Jeder zieht mit dem Finger in seiner Hälfte hoch und runter. Triffst du den Ball mit dem Rand des Schlägers, fliegt er schräger. Jeder Fehler gibt dem anderen einen Punkt, wer zuerst 5 hat, gewinnt. Am Computer: Orange mit <kbd>W</kbd> <kbd>S</kbd>, Blau mit <kbd>▲</kbd> <kbd>▼</kbd>, Pause mit <kbd>P</kbd>',
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#140b2e"/><rect x="24" y="22" width="272" height="136" rx="6" fill="#241a5e"/><path d="M24 28a6 6 0 0 1 6-6h130v136H30a6 6 0 0 1-6-6z" fill="#94411a"/><path d="M160 22h130a6 6 0 0 1 6 6v124a6 6 0 0 1-6 6H160z" fill="#1f4a8f"/><rect x="24" y="22" width="272" height="136" rx="6" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 90h272" stroke="#fff" stroke-opacity=".45" stroke-width="2"/><path d="M160 14v152" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/><rect x="16" y="84" width="22" height="10" rx="5" fill="#c98b4e"/><rect x="36" y="62" width="13" height="54" rx="6.5" fill="#ff7a2f"/><rect x="282" y="54" width="22" height="10" rx="5" fill="#c98b4e"/><rect x="271" y="32" width="13" height="54" rx="6.5" fill="#5aa8ff"/><path d="M60 92L186 66" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"/><circle cx="204" cy="62" r="10" fill="#fff"/></svg>',
 mount(box,api){
  if(!document.getElementById('ttcss')){const e=document.createElement('style');e.id='ttcss';e.textContent='.ttbar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.ttbar button{min-height:48px;font-size:16px}@media(orientation:landscape) and (max-height:520px){body.pfs .ttbar{position:fixed;z-index:30;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));flex-wrap:nowrap;opacity:.8}body.pfs .ttbar button{min-height:44px;font-size:14px;padding:0 12px;background:rgba(20,11,46,.75);color:#fff}}';document.head.appendChild(e)}
  let dif=SH.getDiff('tischtennis');SH.diffBar(box,'tischtennis',d=>{dif=d;reset()});
  const W=800,H=480,M=22,R=11,BX=[52,W-52],BW=16,s=SH.stage(box,W,H,{vh:62}),c=s.c,
   CFG={l:{sp:330,up:1.04,max:640,len:132,bpm:112},m:{sp:430,up:1.055,max:860,len:108,bpm:120},s:{sp:540,up:1.065,max:1080,len:88,bpm:130}};
  const music=makeMusic(),wins=[0,0],keys={};
  let musOn=SH.store.get('tt.musik',true)!==false,state='ready',sc=[0,0],bat,fing=[null,null],ball,dir=1,wait=0,msg=null,rally=0,parts=[],trail=[],flash=[0,0],gone=false,raf=0,last=0,endT=0;
  const cfg=()=>CFG[dif],cl=(v,a,b)=>v<a?a:v>b?b:v;

  const bar=document.createElement('div');bar.className='ttbar';bar.innerHTML='<button type="button" class="ghost" data-a="m"></button><button type="button" class="ghost" data-a="p">⏸ Pause</button>';box.appendChild(bar);
  const mb=bar.querySelector('[data-a=m]');
  const paintBar=()=>{mb.textContent=musOn&&SH.sound?'🎵 Musik ausschalten':'🎵 Musik einschalten'};
  const tempo=()=>cfg().bpm*(Math.max(...sc)===WIN-1?1.08:1);
  const syncMusic=()=>{if(musOn&&SH.sound&&state==='play'&&!gone)music.start(tempo());else music.stop()};
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
   if(b.dataset.a==='m'){musOn=!(musOn&&SH.sound);SH.store.set('tt.musik',musOn);
    if(musOn&&!SH.sound){const g=document.getElementById('snd');g&&g.click()}else SH.click();paintBar();syncMusic()}
   else{SH.click();state==='pause'?resume():pause()}});

  function centre(){ball={x:W/2,y:H/2,vx:0,vy:0};trail=[];rally=0}
  function serve(){const a=(Math.random()<.5?-1:1)*(.15+Math.random()*.4);ball.vx=Math.cos(a)*cfg().sp*dir;ball.vy=Math.sin(a)*cfg().sp;dir=-dir;SH.tone(620,.07,'triangle',.12)}
  function reset(){state='ready';syncMusic();sc=[0,0];bat=[{y:H/2,v:0},{y:H/2,v:0}];fing=[null,null];for(const k in keys)delete keys[k];parts=[];flash=[0,0];msg=null;wait=0;dir=Math.random()<.5?-1:1;centre();
   s.show('Tischtennis','Orange spielt links, Blau rechts. Zieht euren Schläger mit dem Finger. Wer zuerst 5 Punkte hat, gewinnt!',[['Los geht’s!',start]])}
  function start(){s.hide();state='play';wait=3;msg=null;music.rewind();syncMusic()}
  function pause(){if(state!=='play')return;state='pause';fing=[null,null];for(const k in keys)delete keys[k];syncMusic();s.show('Pause',sc[0]+' : '+sc[1],[['Weiter',resume]])}
  function resume(){if(state!=='pause')return;s.hide();state='play';if(wait<1.5)wait=1.5;syncMusic()}
  function burst(x,y,col,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=60+Math.random()*220;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.7,c:col})}}
  function point(p){sc[p]++;flash[p]=1;burst(p?W-M-20:M+20,cl(ball.y,40,H-40),COL[1-p],10);burst(p?W*.75:W*.25,H/2,COL[p],26);
   if(sc[p]>=WIN){wins[p]++;state='over';endT=1.3;msg={t:NAME[p]+' gewinnt!',p};syncMusic();SH.jingle();centre();return}
   SH.tone(520,.12,'triangle',.13);SH.tone(780,.22,'triangle',.13,0,.11);msg={t:'Punkt für '+NAME[p]+'!',p};wait=2.2;centre();music.tempo(tempo())}
  function finish(){const p=sc[0]>sc[1]?0:1;api.finish({board:null,boardName:'Siege insgesamt: Orange '+wins[0]+' : '+wins[1]+' Blau',score:0,label:'Orange '+sc[0]+' : '+sc[1]+' Blau',headline:NAME[p]+' gewinnt! 🏆',againLabel:'Revanche',funken:8},()=>{reset();start()})}

  function step(dt){const L=cfg().len/2;
   for(let p=0;p<2;p++){const b=bat[p],o=b.y,k=p?(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0):(keys.KeyS?1:0)-(keys.KeyW?1:0);
    if(k)b.y+=k*560*dt;else if(fing[p])b.y+=cl(fing[p].y-b.y,-2600*dt,2600*dt);
    b.y=cl(b.y,M+L,H-M-L);b.v=dt?(b.y-o)/dt:0;flash[p]=Math.max(0,flash[p]-dt*1.6)}
   for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.l-=dt}parts=parts.filter(q=>q.l>0);
   if(state==='over'){endT-=dt;if(endT<=0){state='done';finish()}return}
   if(state!=='play')return;
   if(wait>0){const a=Math.ceil(wait);wait-=dt;if(wait<=0){msg=null;if(!ball.vx)serve()}else if(Math.ceil(wait)!==a||a===3&&wait+dt===3)SH.tone(440,.06,'triangle',.07);if(wait<1.2)msg=null;return}
   const n=Math.max(1,Math.ceil(Math.hypot(ball.vx,ball.vy)*dt/6)),h=dt/n;
   for(let i=0;i<n;i++){ball.x+=ball.vx*h;ball.y+=ball.vy*h;
    if(ball.y<M+R&&ball.vy<0||ball.y>H-M-R&&ball.vy>0){ball.vy=-ball.vy;ball.y=cl(ball.y,M+R,H-M-R);SH.tone(300,.04,'triangle',.07)}
    const p=ball.vx<0?0:1,sg=p?-1:1,d=(ball.x-BX[p])*sg,off=ball.y-bat[p].y;
    if(d<BW/2+R&&d>-BW/2&&Math.abs(off)<L+R*.7){rally++;const sp=Math.min(cfg().max,Math.hypot(ball.vx,ball.vy)*cfg().up),
      a=cl(off/L*.8+cl(bat[p].v/2600,-1,1)*.2+(Math.random()-.5)*.08,-.95,.95);
     ball.vx=Math.cos(a)*sp*sg;ball.vy=Math.sin(a)*sp;ball.x=BX[p]+sg*(BW/2+R);SH.tone(p?700:560,.05,'triangle',.16,p?900:720);SH.hiss(.08,.03,0,3500);burst(ball.x,ball.y,COL[p],5)}
    if(ball.x<-R*2)return point(1);if(ball.x>W+R*2)return point(0)}
   trail.push(ball.x,ball.y);if(trail.length>24)trail.splice(0,2)}

  const txt=(t,x,y,z,col,al='center')=>{c.font='400 '+z+'px "Lilita One",Nunito,sans-serif';c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)};
  const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
  function draw(){s.begin();c.fillStyle='#140b2e';c.fillRect(0,0,W,H);
   for(let p=0;p<2;p++){const x=p?W/2:M;c.fillStyle=FELD[p];c.fillRect(x,M,W/2-M,H-2*M);if(flash[p]){c.globalAlpha=flash[p]*.5;c.fillStyle=COL[p];c.fillRect(x,M,W/2-M,H-2*M);c.globalAlpha=1}}
   c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.beginPath();c.moveTo(M,H/2);c.lineTo(W-M,H/2);c.stroke();
   c.strokeStyle='#fff';c.lineWidth=4;c.strokeRect(M,M,W-2*M,H-2*M);
   for(let p=0;p<2;p++){const x=p?W*.75:W*.25;txt(sc[p],x,H*.3,120,'rgba(255,255,255,'+(.3+flash[p]*.6)+')');
    for(let i=0;i<WIN;i++){c.beginPath();c.arc(x+(i-2)*30,M+26,9,0,7);c.fillStyle=i<sc[p]?COL[p]:'rgba(10,5,30,.45)';c.fill();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke()}}
   c.fillStyle='rgba(0,0,0,.25)';c.fillRect(W/2+3,M-10,5,H-2*M+20);c.fillStyle='#fff';c.fillRect(W/2-2.5,M-12,5,H-2*M+24);
   const L=cfg().len;
   for(let p=0;p<2;p++){const x=BX[p],y=bat[p].y,sg=p?1:-1;c.fillStyle='rgba(0,0,0,.28)';rr(x-BW/2+4,y-L/2+6,BW,L,BW/2);c.fill();
    c.fillStyle='#c98b4e';rr(p?x+2:x-38,y-9,36,18,8);c.fill();
    c.fillStyle=DARK[p];rr(x-BW/2+sg*3,y-L/2,BW,L,BW/2);c.fill();c.fillStyle=COL[p];rr(x-BW/2,y-L/2,BW,L,BW/2);c.fill();c.fillStyle='rgba(255,255,255,.4)';rr(x-3,y-L/2+9,4,L-18,2);c.fill()}
   for(let i=0;i<trail.length;i+=2){const f=i/trail.length;c.globalAlpha=f*.35;c.fillStyle=ball.vx>0?COL[0]:COL[1];c.beginPath();c.arc(trail[i],trail[i+1],R*(.4+f*.6),0,7);c.fill()}c.globalAlpha=1;
   if(state!=='over'&&state!=='done'){c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.arc(ball.x+5,ball.y+8,R,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(ball.x,ball.y,R,0,7);c.fill();c.fillStyle='rgba(120,100,180,.25)';c.beginPath();c.arc(ball.x+2,ball.y+3,R*.6,0,7);c.fill()}
   for(const q of parts){c.globalAlpha=Math.min(1,q.l/.5);c.fillStyle=q.c;c.beginPath();c.arc(q.x,q.y,4,0,7);c.fill()}c.globalAlpha=1;
   if(state==='play'&&wait>0||state==='over'){const t=msg?msg.t:Math.ceil(wait)+'',z=msg?46:72;c.font='400 '+z+'px "Lilita One",Nunito,sans-serif';const w=Math.max(110,c.measureText(t).width+56);
    c.fillStyle='rgba(20,11,46,.88)';rr(W/2-w/2,H*.68-46,w,92,24);c.fill();c.strokeStyle=msg?COL[msg.p]:'#fff';c.lineWidth=4;c.stroke();txt(t,W/2,H*.68+2,z,msg?COL[msg.p]:'#fff')}}

  /* Zwei Finger gleichzeitig: jeder Finger gehört zu der Hälfte, in der er aufgesetzt wurde */
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||state!=='play')return;e.preventDefault();const p=s.pos(e),k=p.x<W/2?0:1;fing[k]={id:e.pointerId,y:p.y};try{s.cv.setPointerCapture(e.pointerId)}catch(x){}});
  s.el.addEventListener('pointermove',e=>{for(const f of fing)if(f&&f.id===e.pointerId)f.y=s.pos(e).y});
  for(const t of['pointerup','pointercancel'])s.el.addEventListener(t,e=>{for(let k=0;k<2;k++)if(fing[k]&&fing[k].id===e.pointerId)fing[k]=null});

  function loop(now){if(gone)return;const dt=Math.min(.05,Math.max(0,(now-(last||now))/1000));last=now;step(state==='pause'?0:dt);draw();raf=requestAnimationFrame(loop)}
  s.onfit=draw;paintBar();reset();raf=requestAnimationFrame(loop);
  return{key(e,d){if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)){if(d){if(state==='play')keys[e.code]=1}else delete keys[e.code]}
    else if(d&&(e.code==='KeyP'||e.code==='Escape')){state==='pause'?resume():pause()}},
   pause,sound(){paintBar();syncMusic()},stop(){gone=true;music.stop();cancelAnimationFrame(raf);s.ro.disconnect()}}}});
}
