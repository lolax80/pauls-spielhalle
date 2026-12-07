/* Arcade-Klassiker, Etappe 1: Sternenwächter (Weltraum-Ballerspiel), Quaki Quer (Straße und Fluss überqueren), Flatterfunke (Flugspiel durch Säulen) */
{
const CSS_ID='ar2css';
function css(){if(document.getElementById(CSS_ID))return;const st=document.createElement('style');st.id=CSS_ID;st.textContent='.arpad{display:flex;gap:12px;justify-content:center;margin-top:12px;touch-action:none;user-select:none;-webkit-user-select:none}.arpad button{height:74px;min-width:84px;flex:1;max-width:170px;font-size:32px;border-radius:20px;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),0 5px 0 rgba(0,0,0,.3);touch-action:none}.arpad button.on{background:var(--ink);color:var(--panel);transform:translateY(3px)}.arpad .big{flex:2;background:linear-gradient(#7be36a,#3fb34a);color:#0e3a14}.arpad.dp{display:grid;grid-template-columns:repeat(3,84px);grid-template-rows:repeat(2,64px);justify-content:center}.arpad.dp button{height:100%;min-width:0;max-width:none;flex:none}.arpad.dp .u{grid-column:2;grid-row:1}.arpad.dp .l{grid-column:1;grid-row:2}.arpad.dp .d{grid-column:2;grid-row:2}.arpad.dp .r{grid-column:3;grid-row:2}';document.head.appendChild(st)}
function pad(box,defs,down,up,cls=''){const d=document.createElement('div');d.className='arpad '+cls;d.innerHTML=defs.map(([t,k,c,l])=>`<button type="button" class="${c||''}" data-k="${k}" aria-label="${l||k}">${t}</button>`).join('');box.appendChild(d);
  d.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');down(b.dataset.k,e.pointerId)});
  const rl=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;b.classList.remove('on');up&&up(b.dataset.k,e.pointerId)};for(const ev of['pointerup','pointercancel','lostpointercapture'])d.addEventListener(ev,rl);d.addEventListener('contextmenu',e=>e.preventDefault());return d}
function runLoop(upd,drw,state){let raf=0,last=0,gone=false;const f=now=>{if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;upd(dt);drw(now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return{stop(){gone=true;cancelAnimationFrame(raf)}}}
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)};
const hudTxt=(c,t,x,y,col='#fff',al='left',sz=22)=>{c.font='400 '+sz+'px "Lilita One",Nunito';c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(t,x,y);c.textAlign='left'};

/* ---------- Sternenwächter ---------- */
SH.add({id:'sterne',name:'Sternenwächter',color:'#5aa8ff',tag:'Ballerspiel',cat:'arcade',
 desc:'Verteidige die Sterne gegen Wellen von Raumschrottis. Dein Schiff schießt von allein, du weichst aus und fängst Herzen.',
 help:'Zieh den Finger auf dem Spielfeld nach links und rechts oder nutze ◀ ▶. Am Computer: Pfeile oder A und D. Geschossen wird automatisch. Jede Welle ist schneller. Blaue Herzen geben ein Leben zurück. Wenn Gegner ganz unten ankommen, ist das Spiel aus.',
 boards:[{id:'sterne',name:'Sternenwächter'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#0b1030"/><g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="90" cy="120" r="1.5"/><circle cx="250" cy="40" r="2"/><circle cx="290" cy="130" r="1.5"/><circle cx="180" cy="20" r="1.5"/></g><g fill="#b07cff"><ellipse cx="100" cy="50" rx="18" ry="12"/><ellipse cx="160" cy="50" rx="18" ry="12"/><ellipse cx="220" cy="50" rx="18" ry="12"/></g><g fill="#fff"><circle cx="94" cy="48" r="4"/><circle cx="106" cy="48" r="4"/><circle cx="154" cy="48" r="4"/><circle cx="166" cy="48" r="4"/><circle cx="214" cy="48" r="4"/><circle cx="226" cy="48" r="4"/></g><path d="M160 110l16 36h-32z" fill="#5aa8ff"/><rect x="158" y="80" width="4" height="18" fill="#ffd23f"/></svg>',
 mount(box,api){css();
  const W=420,H=560,s=SH.stage(box,W,H,{vh:64}),c=s.c;let dif=SH.getDiff('sterne');SH.diffBar(box,'sterne',d=>{dif=d;reset()});
  let ship,bul,eb,al,pw,parts,wave,score,lives,mode,dir,shootT,hold={L:0,R:0},keys={},drag=null,gone=false,stars=Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H,v:20+Math.random()*60,r:Math.random()*1.6+.4})),t0=0,inv=0,shake=0;
  const P={l:{fire:1.8,sp:.8,lives:5},m:{fire:1.1,sp:1,lives:3},s:{fire:.7,sp:1.25,lives:3}};
  function spawnWave(){al=[];const rows=Math.min(5,2+Math.floor(wave/2)),cols=7;for(let r=0;r<rows;r++)for(let q=0;q<cols;q++)al.push({x:46+q*54,y:70+r*44,hp:r===0&&wave>2?2:1,r,ph:Math.random()*6});dir=1}
  function reset(){ship={x:W/2,y:H-60};bul=[];eb=[];pw=[];parts=[];wave=1;score=0;lives=P[dif].lives;shootT=0;inv=0;spawnWave();mode='ready';
    s.show('Sternenwächter','Dein Schiff schießt von allein. Weich aus, fang Herzen und halte die Gegner oben!',[['Los geht’s!',()=>{s.hide();mode='play'}]])}
  const burst=(x,y,col,n)=>{for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,l:.5,col})};
  function hurt(){if(inv>0)return;lives--;inv=1.6;shake=.3;SH.tone(150,.35,'sawtooth',.1,50);burst(ship.x,ship.y,'#ff9548',20);if(lives<=0)over()}
  function over(){mode='over';setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('sterne',dif),boardName:'Sternenwächter · '+SH.dname(dif),score,label:score+' Punkte · Welle '+wave,headline:wave>=6?'Sternenheld!':'Das Schiff ist hin!',funken:Math.round((score/60+wave*2)*{l:.6,m:1,s:1.5}[dif])},reset)},700)}
  function upd(dt){for(const q of stars){q.y+=q.v*dt;if(q.y>H){q.y=0;q.x=Math.random()*W}}
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);shake=Math.max(0,shake-dt);if(mode!=='play')return;inv=Math.max(0,inv-dt);
    const mv=(keys.ArrowRight||keys.KeyD||hold.R?1:0)-(keys.ArrowLeft||keys.KeyA||hold.L?1:0);ship.x+=mv*300*dt;if(drag!=null)ship.x+=(drag-ship.x)*Math.min(1,dt*14);ship.x=Math.max(24,Math.min(W-24,ship.x));
    shootT-=dt;if(shootT<=0){shootT=.28;bul.push({x:ship.x,y:ship.y-20});SH.tone(700,.04,'square',.025,500)}
    for(const b of bul)b.y-=620*dt;bul=bul.filter(b=>b.y>-10);
    const sp=(36+wave*7)*P[dif].sp;let edge=false;for(const a of al){a.x+=dir*sp*dt;if(a.x<28||a.x>W-28)edge=true}if(edge){dir=-dir;for(const a of al){a.y+=16;a.x=Math.max(28,Math.min(W-28,a.x))}}
    if(Math.random()<dt*(.5+wave*.18)*P[dif].fire*(al.length?1:0)){const a=al[Math.random()*al.length|0];eb.push({x:a.x,y:a.y+14,vy:170+wave*8})}
    for(const e of eb)e.y+=e.vy*dt;eb=eb.filter(e=>e.y<H+10);
    for(const b of bul)for(const a of al)if(a.hp>0&&Math.abs(b.x-a.x)<20&&Math.abs(b.y-a.y)<16){a.hp--;b.y=-99;if(a.hp<=0){score+=10+wave;burst(a.x,a.y,'#b07cff',10);SH.tone(300,.1,'square',.05,120);if(Math.random()<.08)pw.push({x:a.x,y:a.y})}else SH.tone(500,.05,'square',.04)}
    al=al.filter(a=>a.hp>0);
    for(const e of eb)if(Math.abs(e.x-ship.x)<16&&Math.abs(e.y-ship.y)<18){e.y=H+99;hurt()}
    for(const p of pw){p.y+=90*dt;if(Math.abs(p.x-ship.x)<22&&Math.abs(p.y-ship.y)<22){p.y=H+99;lives=Math.min(P[dif].lives,lives+1);SH.tone(900,.15,'triangle',.08,1400)}}pw=pw.filter(p=>p.y<H+10);
    for(const a of al)if(a.y>ship.y-30){mode='over';lives=0;over();break}
    if(!al.length&&mode==='play'){wave++;score+=50;SH.jingle&&SH.tone(660,.2,'triangle',.08,990);spawnWave();eb=[]}}
  function drw(t){s.begin();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1030');g.addColorStop(1,'#241752');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#fff';for(const q of stars){c.globalAlpha=.4+q.r/3;c.fillRect(q.x,q.y,q.r,q.r)}c.globalAlpha=1;
    c.save();if(shake)c.translate((Math.random()-.5)*8,0);
    for(const a of al){c.save();c.translate(a.x,a.y+Math.sin(t*3+a.ph)*2);c.fillStyle=a.hp>1?'#ff7ac0':['#b07cff','#5ad1ff','#7be36a','#ffb43a','#ff7ac0'][a.r%5];rr(c,-17,-12,34,24,11);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-6,-2,5,0,7);c.arc(6,-2,5,0,7);c.fill();c.fillStyle='#1a1033';c.beginPath();c.arc(-5,-1,2.4,0,7);c.arc(7,-1,2.4,0,7);c.fill();c.fillStyle=c.fillStyle;c.restore()}
    c.fillStyle='#ffd23f';for(const b of bul)rr(c,b.x-2,b.y-9,4,16,2),c.fill();c.fillStyle='#ff5f7e';for(const e of eb){c.beginPath();c.arc(e.x,e.y,5,0,7);c.fill()}
    for(const p of pw){c.fillStyle='#5aa8ff';c.font='26px sans-serif';c.textAlign='center';c.fillText('💙',p.x,p.y);c.textAlign='left'}
    if(mode!=='over'&&!(inv>0&&Math.sin(t*30)>0)){c.save();c.translate(ship.x,ship.y);c.fillStyle='#ff9548';c.beginPath();c.moveTo(-6,16);c.lineTo(0,30+Math.random()*8);c.lineTo(6,16);c.fill();c.fillStyle='#dfe8ff';c.beginPath();c.moveTo(0,-22);c.lineTo(20,16);c.lineTo(8,10);c.lineTo(-8,10);c.lineTo(-20,16);c.closePath();c.fill();c.fillStyle='#5aa8ff';c.beginPath();c.moveTo(0,-22);c.lineTo(8,10);c.lineTo(-8,10);c.closePath();c.fill();SH.hero(c,0,-2,9,SH.skin(),{t,look:[0,-1]});c.restore()}
    for(const p of parts){c.globalAlpha=Math.max(0,p.l*2);c.fillStyle=p.col;c.fillRect(p.x-3,p.y-3,6,6)}c.globalAlpha=1;c.restore();
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,W,40);hudTxt(c,score+' Punkte',12,21);hudTxt(c,'Welle '+wave,W/2,21,'#ffd23f','center',20);hudTxt(c,'♥'.repeat(Math.max(0,lives)),W-12,21,'#ff5f7e','right')}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;drag=s.pos(e).x;s.cv.setPointerCapture&&s.cv.setPointerCapture(e.pointerId)});s.el.addEventListener('pointermove',e=>{if(drag!=null)drag=s.pos(e).x});const un=()=>{drag=null};for(const ev of['pointerup','pointercancel'])s.el.addEventListener(ev,un);
  pad(box,[['◀','L','','links'],['▶','R','','rechts']],k=>{hold[k]=1},k=>{hold[k]=0});
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(e,d){if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys[e.code]=d;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});

/* ---------- Quaki Quer ---------- */
SH.add({id:'quaki',name:'Quaki Quer',color:'#7be36a',tag:'Geschicklichkeit',cat:'arcade',
 desc:'Hilf Quaki über die Straße und den Fluss bis zu den fünf Seerosen. Weich Autos aus und hüpf auf Baumstämme.',
 help:'Mit den Pfeil-Knöpfen oder auf dem Spielfeld wischen hüpft Quaki ein Feld weiter. Am Computer: Pfeile oder WASD. Autos sind gefährlich, im Wasser musst du auf einem Baumstamm oder einer Schildkröte stehen. Fünf Seerosen füllen, dann geht es schneller weiter.',
 boards:[{id:'quaki',name:'Quaki Quer'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="60" fill="#2a64b8"/><rect y="60" width="320" height="30" fill="#58b84a"/><rect y="90" width="320" height="90" fill="#3b3b55"/><rect x="50" y="20" width="90" height="20" rx="9" fill="#8a5a3a"/><rect x="200" y="20" width="70" height="20" rx="9" fill="#8a5a3a"/><rect x="60" y="110" width="50" height="24" rx="8" fill="#ff5f7e"/><rect x="190" y="140" width="54" height="24" rx="8" fill="#ffd23f"/><ellipse cx="160" cy="76" rx="16" ry="12" fill="#7be36a"/><circle cx="154" cy="70" r="4" fill="#fff"/><circle cx="166" cy="70" r="4" fill="#fff"/></svg>',
 mount(box,api){css();
  const C=9,R=12,TS=46,W=C*TS,H=R*TS+0,s=SH.stage(box,W,H,{vh:66}),c=s.c;let dif=SH.getDiff('quaki');SH.diffBar(box,'quaki',d=>{dif=d;reset()});
  /* Reihen von unten (0 = Start) nach oben (11 = Ziel) */
  const ROWS=['s','r','r','r','r','m','w','w','w','w','w','g'];
  let fr,lanes,score,lives,lvl,mode,home,tl,maxRow,gone=false,hopT=0,keys={},parts=[],deadT=0,msg='';
  const spd={l:.75,m:1,s:1.3};
  function mkLanes(){lanes={};let i=0;for(let r=0;r<R;r++){const t=ROWS[r];if(t!=='r'&&t!=='w')continue;const sg=(r%2?1:-1),k=i++;const base=(t==='r'?55:42)+k*9+lvl*6;lanes[r]={t,v:sg*base*spd[dif],items:[]};
      const n=t==='r'?4:3,len=t==='r'?(k%3===2?2:1):(2+(k%2)),gap=(C+4)/n;for(let j=0;j<n;j++)lanes[r].items.push({x:(j*gap+(k*1.7)%gap)*TS,len,col:['#ff5f7e','#ffd23f','#5aa8ff','#ff9548'][(j+k)%4],tur:t==='w'&&k%3===0})}}
  function reset(){lvl=1;score=0;lives={l:5,m:3,s:2}[dif];home=[0,0,0,0,0];newFrog();mkLanes();mode='ready';s.show('Quaki Quer','Bring Quaki über Straße und Fluss zu den Seerosen!',[['Los geht’s!',()=>{s.hide();mode='play'}]])}
  function newFrog(){fr={r:0,x:4*TS};maxRow=0;tl=30;deadT=0}
  function die(why){if(mode!=='play')return;mode='dead';deadT=.9;lives--;SH.tone(160,.4,'sawtooth',.1,50);for(let i=0;i<14;i++)parts.push({x:fr.x+TS/2,y:H-(fr.r+.5)*TS,vx:(Math.random()-.5)*260,vy:(Math.random()-.5)*260,l:.6,col:why==='w'?'#8ad0ff':'#7be36a'})}
  function hop(dc,dr){if(mode!=='play'||hopT>0)return;const nr=fr.r+dr;if(nr<0||nr>=R)return;let nx=fr.x+dc*TS;if(dr&&ROWS[nr]!=='w')nx=Math.round(nx/TS)*TS;nx=Math.max(-TS/2,Math.min(W-TS/2,nx));
    if(nr===R-1){const nc=Math.round(nx/TS),slot=nc/2;if(nc%2!==0||slot<0||slot>4||home[slot])return;nx=nc*TS}
    fr.r=nr;fr.x=nx;hopT=.09;SH.tone(520,.05,'square',.04,760);if(nr>maxRow){maxRow=nr;score+=10}
    if(nr===R-1){const slot=Math.round(nx/TS)/2;home[slot]=1;score+=100+Math.round(tl)*2;SH.tone(880,.2,'triangle',.08,1320);if(home.every(Boolean)){lvl++;score+=300;home=[0,0,0,0,0];mkLanes();toast2('Alle Seerosen! Weiter geht es schneller.')}newFrog()}}
  let tmsg=0;const toast2=m=>{msg=m;tmsg=2};
  function over(){mode='over';setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('quaki',dif),boardName:'Quaki Quer · '+SH.dname(dif),score,label:score+' Punkte · Runde '+lvl,headline:lvl>1?'Super gehüpft!':'Platsch!',funken:Math.round((score/50+lvl*3)*{l:.6,m:1,s:1.5}[dif])},reset)},500)}
  function upd(dt){hopT=Math.max(0,hopT-dt);tmsg=Math.max(0,tmsg-dt);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);
    if(mode==='dead'){deadT-=dt;if(deadT<=0){if(lives<=0)over();else{newFrog();mode='play'}}}
    for(const k in lanes){const L=lanes[k];for(const it of L.items){it.x+=L.v*dt;const w=it.len*TS;if(L.v>0&&it.x>W+TS)it.x=-w-TS*2;if(L.v<0&&it.x<-w-TS)it.x=W+TS*2}}
    if(mode!=='play')return;tl-=dt;if(tl<=0){die('t');return}
    const L=lanes[fr.r];if(L){const cx=fr.x+TS/2;let on=null;
      for(const it of L.items){const a=it.x,b=it.x+it.len*TS;if(L.t==='r'){if(cx+12>a+3&&cx-12<b-3)on=it}else if(cx>a+10&&cx<b-10)on=it}
      if(L.t==='r'&&on)return die('c');
      if(L.t==='w'){if(!on)return die('w');fr.x+=L.v*dt;if(fr.x<-TS/2||fr.x>W-TS/2)return die('w')}}}
  function drw(t){s.begin();const col=r=>H-(r+1)*TS;
    for(let r=0;r<R;r++){const y=H-(r+1)*TS,tp=ROWS[r];c.fillStyle=tp==='r'?'#3b3b55':tp==='w'?'#2a64b8':tp==='g'?'#1f6f4a':'#58b84a';c.fillRect(0,y,W,TS);
      if(tp==='r'){c.fillStyle='rgba(255,255,255,.35)';if(ROWS[r+1]==='r')for(let x=0;x<W;x+=44)c.fillRect(x+6,y+TS-2,26,3)}
      if(tp==='w'){c.fillStyle='rgba(255,255,255,.1)';for(let x=(t*20+r*13)%40;x<W;x+=40)c.fillRect(x,y+14,18,3)}}
    for(let i=0;i<5;i++){const x=i*2*TS,y=H-R*TS;c.fillStyle='#2a64b8';c.fillRect(x+3,y+2,TS-6,TS-4);c.fillStyle=home[i]?'#ff7ac0':'#3fb34a';c.beginPath();c.ellipse(x+TS/2,y+TS/2,16,12,0,0,7);c.fill()}
    c.fillStyle='#7be36a';
    for(const k in lanes){const L=lanes[k],y=H-(+k+1)*TS;for(const it of L.items){const w=it.len*TS;
      if(L.t==='r'){c.fillStyle=it.col;rr(c,it.x+3,y+7,w-6,TS-14,9);c.fill();c.fillStyle='rgba(20,10,40,.55)';rr(c,it.x+(L.v>0?w*.55:w*.12),y+11,w*.32,TS-22,5);c.fill();c.fillStyle='#fff6c0';c.fillRect(L.v>0?it.x+w-8:it.x+4,y+10,4,6);c.fillRect(L.v>0?it.x+w-8:it.x+4,y+TS-16,4,6)}
      else if(it.tur){for(let q=0;q<it.len;q++){c.fillStyle='#3fb34a';c.beginPath();c.ellipse(it.x+q*TS+TS/2,y+TS/2,TS*.4,TS*.32,0,0,7);c.fill();c.fillStyle='#2a8a38';c.beginPath();c.arc(it.x+q*TS+TS/2,y+TS/2,9,0,7);c.fill()}}
      else{c.fillStyle='#8a5a3a';rr(c,it.x+2,y+8,w-4,TS-16,12);c.fill();c.fillStyle='#a8744a';rr(c,it.x+6,y+12,w-12,6,3);c.fill();c.fillStyle='#6a4228';c.beginPath();c.arc(it.x+w-8,y+TS/2,7,0,7);c.fill()}}}
    if(mode!=='over'&&mode!=='dead'){const x=fr.x+TS/2,y=H-(fr.r+.5)*TS-(hopT>0?6:0);c.save();c.translate(x,y);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(0,12,14,5,0,0,7);c.fill();SH.hero(c,0,0,17,SH.skin(),{t,look:[0,-1],blink:(t%4)<.1});c.restore()}
    for(const p of parts){c.globalAlpha=Math.max(0,p.l*1.8);c.fillStyle=p.col;c.fillRect(p.x-3,p.y-3,6,6)}c.globalAlpha=1;
    c.fillStyle='rgba(0,0,0,.4)';c.fillRect(0,0,W,34);hudTxt(c,score+' Punkte',10,18,'#fff','left',19);hudTxt(c,'Runde '+lvl,W/2,18,'#ffd23f','center',17);hudTxt(c,'♥'.repeat(Math.max(0,lives)),W-10,18,'#ff5f7e','right',19);
    c.fillStyle='#3a3a5a';c.fillRect(10,H-8,W-20,5);c.fillStyle=tl<8?'#ff5f7e':'#7be36a';c.fillRect(10,H-8,(W-20)*Math.max(0,tl)/30,5);
    if(tmsg>0){c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,H/2-24,W,48);hudTxt(c,msg,W/2,H/2,'#ffd23f','center',20)}}
  let sw=null;s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;sw={x:e.clientX,y:e.clientY};if(mode==='play'&&0)hop(0,1)});
  s.el.addEventListener('pointerup',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;sw=null;if(Math.hypot(dx,dy)<14)hop(0,1);else if(Math.abs(dx)>Math.abs(dy))hop(dx>0?1:-1,0);else hop(0,dy<0?1:-1)});
  pad(box,[['▲','u','u','hoch'],['◀','l','l','links'],['▼','d','d','runter'],['▶','r','r','rechts']],k=>{({u:()=>hop(0,1),d:()=>hop(0,-1),l:()=>hop(-1,0),r:()=>hop(1,0)})[k]()},null,'dp');
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(e,d){if(!d)return;const m={ArrowUp:[0,1],KeyW:[0,1],ArrowDown:[0,-1],KeyS:[0,-1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];if(m){e.preventDefault&&e.preventDefault();hop(m[0],m[1])}},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});

/* ---------- Flatterfunke ---------- */
SH.add({id:'flatter',name:'Flatterfunke',color:'#ffd23f',tag:'Flugspiel',cat:'arcade',
 desc:'Tippe, um zu flattern, und flieg durch die Lücken der Kristallsäulen. Wie weit kommst du?',
 help:'Tippe irgendwo auf das Spielfeld oder auf den großen Knopf, um zu flattern. Am Computer: Leertaste oder Pfeil hoch. Jede Lücke gibt einen Punkt. Auf Leicht sind die Lücken groß, auf Schwer klein und die Säulen bewegen sich.',
 boards:[{id:'flatter',name:'Flatterfunke'}],
 art:'<svg viewBox="0 0 320 180"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa8ff"/><stop offset="1" stop-color="#cdeeff"/></linearGradient></defs><rect width="320" height="180" fill="url(#fg)"/><rect x="200" y="0" width="44" height="60" rx="6" fill="#3fb34a"/><rect x="200" y="120" width="44" height="60" rx="6" fill="#3fb34a"/><circle cx="100" cy="90" r="18" fill="#ff7a2f"/><circle cx="106" cy="84" r="5" fill="#fff"/><circle cx="108" cy="84" r="2" fill="#1a1033"/><path d="M82 98l-22 10 22 2z" fill="#ffd23f"/></svg>',
 mount(box,api){css();
  const W=420,H=520,s=SH.stage(box,W,H,{vh:64}),c=s.c;let dif=SH.getDiff('flatter');SH.diffBar(box,'flatter',d=>{dif=d;reset()});
  const P={l:{gap:190,sp:150,mv:0},m:{gap:160,sp:175,mv:0},s:{gap:138,sp:200,mv:28}};
  let b,pipes,score,mode,gone=false,keys={},spawnX,cloud=Array.from({length:5},(_,i)=>({x:i*110,y:40+i*70%260,s:.4+i%3*.2})),gnd=0,tm=0;
  function reset(){b={x:110,y:H/2,v:0,rot:0};pipes=[];score=0;spawnX=W+60;mode='ready';gnd=0;tm=0;s.show('Flatterfunke','Tippe zum Flattern und flieg durch die Lücken!',[['Los geht’s!',()=>{s.hide();mode='play';flap()}]])}
  function flap(){if(mode==='ready')return;if(mode!=='play')return;b.v=-340;SH.tone(620,.07,'sine',.05,900)}
  function addPipe(){const g=P[dif].gap,top=70+Math.random()*(H-140-g-70);pipes.push({x:W+40,top,g,ph:Math.random()*6,done:0})}
  function over(){mode='dead';SH.tone(150,.4,'sawtooth',.1,50);setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('flatter',dif),boardName:'Flatterfunke · '+SH.dname(dif),score,label:score+' Säulen',headline:score>=15?'Flügelstark!':score>=5?'Schön geflattert!':'Autsch!',funken:Math.round((score*1.2+2)*{l:.6,m:1,s:1.5}[dif])},reset)},700)}
  function upd(dt){cloud.forEach(q=>{q.x-=q.s*30*dt;if(q.x<-80)q.x=W+80});if(mode==='ready'){tm+=dt;b.y=H/2+Math.sin(tm*4)*8;return}
    if(mode==='dead'){b.v+=1300*dt;b.y=Math.min(H-50,b.y+b.v*dt);b.rot=Math.min(1.4,b.rot+dt*4);return}
    if(mode!=='play')return;tm+=dt;gnd=(gnd+P[dif].sp*dt)%40;b.v+=1050*dt;b.y+=b.v*dt;b.rot=Math.max(-.5,Math.min(1.1,b.v/500));
    if(!pipes.length||pipes[pipes.length-1].x<W-230)addPipe();
    for(const p of pipes){p.x-=P[dif].sp*dt;const off=P[dif].mv?Math.sin(tm*1.6+p.ph)*P[dif].mv:0;p.off=off;
      if(!p.done&&p.x+26<b.x){p.done=1;score++;SH.tone(900,.08,'triangle',.07,1300)}
      if(b.x+14>p.x-26&&b.x-14<p.x+26){const t=p.top+off,bt=t+p.g;if(b.y-14<t||b.y+14>bt)return over()}}
    pipes=pipes.filter(p=>p.x>-60);if(b.y>H-50||b.y<-30)over()}
  function drw(t){s.begin();const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5aa8ff');g.addColorStop(1,'#cdeeff');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.7)';for(const q of cloud){c.beginPath();c.ellipse(q.x,q.y,46*q.s+20,16*q.s+8,0,0,7);c.fill()}
    for(const p of pipes){const off=p.off||0,t=p.top+off,bt=t+p.g;for(const[y0,y1,flip]of[[-10,t,0],[bt,H-40,1]]){const g2=c.createLinearGradient(p.x-26,0,p.x+26,0);g2.addColorStop(0,'#2a8a38');g2.addColorStop(.5,'#6fe07a');g2.addColorStop(1,'#2a8a38');c.fillStyle=g2;rr(c,p.x-22,y0,44,y1-y0,6);c.fill();rr(c,p.x-27,flip?y0:y1-22,54,22,6);c.fill()}}
    c.fillStyle='#8a5a3a';c.fillRect(0,H-40,W,40);c.fillStyle='#58b84a';c.fillRect(0,H-40,W,10);c.fillStyle='rgba(0,0,0,.15)';for(let x=-gnd;x<W;x+=40)c.fillRect(x,H-28,20,6);
    c.save();c.translate(b.x||110,b.y);c.rotate(b.rot);const fl=Math.sin(tm*18)*8;c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.ellipse(-4,4,12,6+fl*.4,-.3,0,7);c.fill();SH.hero(c,0,0,18,SH.skin(),{t,look:[1,.2],blink:(t%4)<.1,sad:mode==='dead'});c.restore();
    hudTxt(c,String(score),W/2,60,'#fff','center',56);c.strokeStyle='rgba(0,0,0,.3)'}
  const fl2=()=>flap();
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;e.preventDefault();fl2()});
  pad(box,[['Flattern ⤒','f','big','flattern']],()=>fl2());
  s.onfit=()=>drw(performance.now()/1000);reset();const lp=runLoop(upd,drw);
  return{key(e,d){if(d&&['Space','ArrowUp','KeyW'].includes(e.code)){e.preventDefault&&e.preventDefault();if(!e.repeat)fl2()}},pause(){},sound(){},stop(){gone=true;lp.stop();s.ro&&s.ro.disconnect()}}}});
}
