/* Funken-Duell: Pong zu zweit über die gekoppelte Verbindung. Ein Gerät rechnet (Gastgeber), das andere zeigt und steuert. */
{
let invite=null,inviteEl=null;
function banner(on){if(!on){inviteEl&&inviteEl.remove();inviteEl=null;return}if(inviteEl)return;inviteEl=document.createElement('div');inviteEl.className='upd';inviteEl.innerHTML='🏓 Duell-Einladung! <button>Annehmen</button>';inviteEl.querySelector('button').onclick=()=>{banner(false);location.hash='duell'};document.body.appendChild(inviteEl)}
function whenLink(fn){if(SH.link)fn();else setTimeout(()=>whenLink(fn),300)}
whenLink(()=>{SH.link.on('dstart',o=>{if(location.hash==='#duell'&&SH.link._duelGuest){SH.link._duelGuest(o);return}invite=o;banner(true)});SH.link.on('state',st=>{if(st!=='connected'){invite=null;banner(false)}})});
const css=()=>{if(document.getElementById('dlcss'))return;const st=document.createElement('style');st.id='dlcss';st.textContent='.dlpad{display:flex;gap:12px;justify-content:center;margin-top:12px;touch-action:none;user-select:none;-webkit-user-select:none}.dlpad button{height:74px;flex:1;max-width:190px;font-size:32px;border-radius:20px;background:var(--panel);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),0 5px 0 rgba(0,0,0,.3);touch-action:none}.dlpad button.on{background:var(--ink);color:var(--panel);transform:translateY(3px)}';document.head.appendChild(st)};
SH.add({id:'duell',name:'Funken-Duell',color:'#ff7a2f',tag:'Zu zweit',cat:'zweit',
 desc:'Pong zu zweit: Jeder spielt am eigenen Gerät, beide Geräte müssen gekoppelt sein. Wer zuerst fünf Punkte hat, gewinnt.',
 help:'Zuerst die beiden Geräte koppeln (Eltern-Kopplung im Elternbereich oder „Mit Freund spielen“ ohne PIN). Dann öffnet eines das Duell und tippt auf „Duell starten“, das andere nimmt die Einladung an. Mit dem Finger auf dem Spielfeld ziehen oder ◀ ▶ benutzen, um den Schläger zu bewegen. Am Computer: Pfeile oder A und D.',
 boards:[{id:'duell',name:'Funken-Duell'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1a0f3c"/><path d="M0 90h320" stroke="#fff" stroke-opacity=".3" stroke-dasharray="10 10" stroke-width="3"/><rect x="110" y="18" width="100" height="12" rx="6" fill="#5aa8ff"/><rect x="110" y="150" width="100" height="12" rx="6" fill="#ff7a2f"/><circle cx="190" cy="85" r="9" fill="#ffd23f"/></svg>',
 mount(box,api){css();
  const W=360,H=520,s=SH.stage(box,W,H,{vh:66}),c=s.c,L=SH.link,offs=[];const on=(t,fn)=>{L.on(t,fn);offs.push(()=>L.off(t,fn))};
  let mode='wait',host=false,gone=false,hold={L:0,R:0},keys={},drag=null,st={bx:W/2,by:H/2,vx:0,vy:0,hp:W/2,gp:W/2,hs:0,gs:0,ph:'wait'},dif=SH.getDiff('duell'),sendT=0,serveT=0,lastDir=1,done=false,t0=0,myX=W/2;
  const sp0={l:230,m:290,s:350};
  const PW=84,PH=12;
  const peer=()=>L.peerRole==='kind'?'Pauls Gerät':L.peerRole==='eltern'?'Elterngerät':L.peerRole==='freund'?'dem Freund':'dem anderen Gerät';
  function wait(){mode='wait';if(L.state!=='connected'){s.show('Funken-Duell','Dafür müssen zwei Geräte gekoppelt sein. Das geht über „Mit Freund spielen“ im Ordner „Zu zweit“.',[['Zurück',()=>{location.hash=''}]]);return}
    s.show('Funken-Duell','Verbunden mit '+peer()+'. Wer zuerst 5 Punkte hat, gewinnt. Schwierigkeit gilt für den, der startet.',[['Duell starten',startHost],...(invite?[['Einladung annehmen',()=>guest(invite)]]:[])])}
  function startHost(){host=true;done=false;L.send({t:'dstart',dif});st={bx:W/2,by:H/2,vx:0,vy:0,hp:W/2,gp:W/2,hs:0,gs:0,ph:'play'};s.hide();mode='play';serveT=1;lastDir=1;s.show('Warte …','Das andere Gerät muss die Einladung annehmen.',[['Abbrechen',()=>{L.send({t:'dend',cancel:1});wait()}]]);mode='invited'}
  function guest(o){invite=null;banner(false);host=false;done=false;dif=o.dif||dif;L.send({t:'daccept'});st={bx:W/2,by:H/2,hp:W/2,gp:W/2,hs:0,gs:0,ph:'play'};s.hide();mode='play'}
  L._duelGuest=o=>{if(mode==='wait'||mode==='guest')guest(o);else invite=o};
  on('daccept',()=>{if(mode==='invited'){s.hide();mode='play';serveT=.8}});
  on('dstate',o=>{if(!host&&mode==='play')st=o});
  on('dpad',o=>{if(host)st.gp=Math.max(PW/2,Math.min(W-PW/2,o.x))});
  on('dend',o=>{if(o.cancel){if(mode==='play'||mode==='invited'){wait()}return}if(!host&&!done){st.hs=o.hs;st.gs=o.gs;finish()}});
  on('state',stt=>{if(stt!=='connected'&&mode==='play'&&!done){mode='lost';s.show('Verbindung weg','Das Duell wurde unterbrochen.',[['Okay',wait]])}});
  function finish(){if(done)return;done=true;mode='over';const me=host?st.hs:st.gs,op=host?st.gs:st.hs,win=me>op;SH.tone(win?880:200,.3,'triangle',.1);if(win)SH.jingle();
    setTimeout(()=>{if(gone)return;api.finish({board:SH.bid('duell',dif),boardName:'Funken-Duell · '+SH.dname(dif),score:me*100+(win?500:0),label:me+' : '+op+(win?' · gewonnen':' · verloren'),headline:win?'Du hast gewonnen!':'Knapp verloren!',funken:win?12:5},wait)},500)}
  function serve(){const a=(Math.random()-.5)*.9,sp=sp0[dif];st.bx=W/2;st.by=H/2;st.vx=Math.sin(a)*sp;st.vy=lastDir*Math.cos(a)*sp;serveT=0}
  function upd(dt){if(mode!=='play')return;
    const mv=((keys.ArrowRight||keys.KeyD||hold.R)?1:0)-((keys.ArrowLeft||keys.KeyA||hold.L)?1:0);myX+=mv*430*dt;if(drag!=null)myX=drag;myX=Math.max(PW/2,Math.min(W-PW/2,myX));
    if(host){st.hp=myX;if(serveT>0){serveT-=dt;if(serveT<=0)serve()}
      else{st.bx+=st.vx*dt;st.by+=st.vy*dt;if(st.bx<8){st.bx=8;st.vx=Math.abs(st.vx)}if(st.bx>W-8){st.bx=W-8;st.vx=-Math.abs(st.vx)}
        const hy=H-40,gy=40;
        if(st.vy>0&&st.by+8>=hy-PH/2&&st.by<hy+PH&&Math.abs(st.bx-st.hp)<PW/2+8){const o=(st.bx-st.hp)/(PW/2),sp=Math.hypot(st.vx,st.vy)*1.04;st.vx=Math.sin(o*1.0)*sp;st.vy=-Math.cos(o*1.0)*sp;st.by=hy-PH/2-8;SH.tone(520,.05,'square',.05)}
        if(st.vy<0&&st.by-8<=gy+PH/2&&st.by>gy-PH&&Math.abs(st.bx-st.gp)<PW/2+8){const o=(st.bx-st.gp)/(PW/2),sp=Math.hypot(st.vx,st.vy)*1.04;st.vx=Math.sin(o*1.0)*sp;st.vy=Math.cos(o*1.0)*sp;st.by=gy+PH/2+8;SH.tone(620,.05,'square',.05)}
        if(st.by>H+10){st.gs++;lastDir=-1;SH.tone(180,.3,'sawtooth',.08);serveT=1;st.vx=st.vy=0;st.by=H/2;st.bx=W/2}
        if(st.by<-10){st.hs++;lastDir=1;SH.tone(900,.2,'triangle',.08);serveT=1;st.vx=st.vy=0;st.by=H/2;st.bx=W/2}
        if(st.hs>=5||st.gs>=5){L.send({t:'dend',hs:st.hs,gs:st.gs});finish();return}}
      sendT-=dt;if(sendT<=0){sendT=.033;L.send({t:'dstate',bx:st.bx,by:st.by,hp:st.hp,gp:st.gp,hs:st.hs,gs:st.gs})}}
    else{sendT-=dt;if(sendT<=0){sendT=.033;L.send({t:'dpad',x:W-myX})}}}
  function drw(t){s.begin();c.fillStyle='#1a0f3c';c.fillRect(0,0,W,H);c.save();if(!host){c.translate(W,H);c.scale(-1,-1)}
    c.strokeStyle='rgba(255,255,255,.25)';c.setLineDash([12,12]);c.lineWidth=3;c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
    const me=host?st.hp:W-myX;const gp=host?st.gp:st.gp;
    const gx=host?st.gp:W-myX;c.fillStyle='#5aa8ff';c.beginPath();c.roundRect?c.roundRect(gx-PW/2,40-PH/2,PW,PH,6):c.rect(gx-PW/2,40-PH/2,PW,PH);c.fill();
    c.fillStyle='#ff7a2f';c.beginPath();c.roundRect?c.roundRect(st.hp-PW/2,H-40-PH/2,PW,PH,6):c.rect(st.hp-PW/2,H-40-PH/2,PW,PH);c.fill();
    c.save();c.translate(st.bx,st.by);if(!host){c.scale(-1,-1)}SH.hero(c,0,0,10,SH.skin(),{t,look:[0,0]});c.restore();c.restore();
    const my=host?st.hs:st.gs,op=host?st.gs:st.hs;c.font='400 54px "Lilita One",Nunito';c.textAlign='center';c.fillStyle='rgba(255,255,255,.18)';c.fillText(op,W/2,H/2-48);c.fillText(my,W/2,H/2+90);c.textAlign='left'}
  s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;drag=s.pos(e).x;s.cv.setPointerCapture&&s.cv.setPointerCapture(e.pointerId)});s.el.addEventListener('pointermove',e=>{if(drag!=null)drag=s.pos(e).x});for(const ev of['pointerup','pointercancel'])s.el.addEventListener(ev,()=>{drag=null});
  const pd=document.createElement('div');pd.className='dlpad';pd.innerHTML='<button type="button" data-k="L" aria-label="links">◀</button><button type="button" data-k="R" aria-label="rechts">▶</button>';box.appendChild(pd);
  pd.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');hold[b.dataset.k]=1});const rl=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;b.classList.remove('on');hold[b.dataset.k]=0};for(const ev of['pointerup','pointercancel','lostpointercapture'])pd.addEventListener(ev,rl);
  let raf=0,last=0;const f=now=>{if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;upd(dt);drw(now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
  s.onfit=()=>drw(performance.now()/1000);
  if(invite&&L.state==='connected'){guest(invite)}else wait();
  return{key(e,d){if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){keys[e.code]=d;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);L._duelGuest=null;offs.forEach(f=>f());s.ro&&s.ro.disconnect()}}}});
}
