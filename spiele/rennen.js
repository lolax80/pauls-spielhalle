/* Rundenrausch: Rennspiel von oben. Gas ist automatisch, du lenkst nur links und rechts und zündest den Boost */
{
/*RACE*/
const TAU=Math.PI*2,N=420,HALF=88;
const TR=[
 {name:'Sonnenring',laps:3,f:t=>[1000*Math.cos(t),640*Math.sin(t)],col:['#3a7d44','#2f6a3a']},
 {name:'Kleeblatt',laps:3,f:t=>{const r=820*(1+.16*Math.cos(3*t));return[r*Math.cos(t),r*Math.sin(t)]},col:['#c9a14a','#b88f3a']},
 {name:'Zackenpfad',laps:3,f:t=>{const r=900*(1+.14*Math.cos(4*t+.5));return[r*1.25*Math.cos(t),r*Math.sin(t)]},col:['#5a7bd0','#4a68b8']},
 {name:'Schlangenkurs',laps:3,f:t=>{const r=950*(1+.13*Math.cos(5*t)+.05*Math.sin(2*t));return[r*Math.cos(t),r*Math.sin(t)]},col:['#8a5ab8','#774aa3']}
];
function build(T){const c=[];for(let i=0;i<N;i++){const p=T.f(i/N*TAU);c.push({x:p[0],y:p[1]})}
  for(let i=0;i<N;i++){const a=c[i],b=c[(i+1)%N];a.a=Math.atan2(b.y-a.y,b.x-a.x)}
  let len=0;for(let i=0;i<N;i++)len+=Math.hypot(c[(i+1)%N].x-c[i].x,c[(i+1)%N].y-c[i].y);
  let minR=1e9;for(let i=0;i<N;i++){const a=c[i].a,b=c[(i+1)%N].a;let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;const sl=Math.hypot(c[(i+1)%N].x-c[i].x,c[(i+1)%N].y-c[i].y);if(Math.abs(d)>1e-6)minR=Math.min(minR,sl/Math.abs(d))}
  return{...T,c,len,minR,pick:[...Array(8).keys()].map(k=>Math.floor((k+.5)/8*N))}}
const VMAX={l:250,m:290,s:320},AIF={l:[.78,.84,.9],m:[.88,.94,.99],s:[.96,1,1.04]};
function mkCar(B,idx,off,v){const p=B.c[(idx+N)%N],nx=-Math.sin(p.a),ny=Math.cos(p.a);return{x:p.x+nx*off,y:p.y+ny*off,a:p.a,v:0,idx:(idx+N)%N,prog:idx,boost:0,en:60,off:0,lap:0,fin:0,t:0,rank:0,spin:0}}
function nearest(B,car){let best=1e18,bi=car.idx;for(let k=-14;k<=14;k++){const i=(car.idx+k+N)%N,p=B.c[i],d=(p.x-car.x)**2+(p.y-car.y)**2;if(d<best){best=d;bi=i}}return{i:bi,d:Math.sqrt(best)}}
function stepCar(B,car,st,bo,dt,vmax){const nr=nearest(B,car);let di=nr.i-car.idx;if(di>N/2)di-=N;if(di<-N/2)di+=N;car.prog+=di;car.idx=nr.i;car.off=nr.d;
  const out=nr.d>HALF,usingB=bo&&car.en>0;if(usingB)car.en=Math.max(0,car.en-38*dt);
  const vt=vmax*(usingB?1.4:1)*(out?.52:1)*(car.spin>0?.5:1);car.spin=Math.max(0,car.spin-dt);
  car.v+=(vt-car.v)*Math.min(1,dt*(vt>car.v?1.5:4));
  car.a+=st*dt*2.7*(.45+.55*Math.min(1,car.v/vmax));car.x+=Math.cos(car.a)*car.v*dt;car.y+=Math.sin(car.a)*car.v*dt;car.boosting=usingB}
function bot(B,car,vmax,lane){const look=7+Math.floor(car.v/26),tp=B.c[(car.idx+look)%N],nx=-Math.sin(tp.a),ny=Math.cos(tp.a),tx=tp.x+nx*lane,ty=tp.y+ny*lane;
  let e=Math.atan2(ty-car.y,tx-car.x)-car.a;while(e>Math.PI)e-=TAU;while(e<-Math.PI)e+=TAU;return e>.06?1:e<-.06?-1:0}
/*ENDRACE*/

SH.add({id:'rennen',name:'Rundenrausch',color:'#ff4d6d',tag:'Rennspiel',cat:'rennen',
 desc:'Drei Runden auf vier Rundkursen. Das Gas kommt von allein, du lenkst nur links und rechts. Sammle Blitze und zünde den Boost, um die Gegner zu überholen.',
 help:'Lenken: Finger links oder rechts auf das Spielfeld halten, oder die großen Knöpfe ◀ ▶ benutzen. Boost: Knopf ⚡ halten. Mit der Tastatur: Pfeile oder A und D lenken, Leertaste oder Pfeil hoch gibt Boost. Bleib auf der Strecke, im Gras bist du langsam. Blitze füllen den Boost auf.',
 boards:TR.map((t,i)=>({id:'rr'+i,name:'Rundenrausch: '+t.name})),
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#2f6a3a"/><path d="M60 100c0-50 60-70 110-60s90 20 90 60-50 50-100 50-100 10-100-50z" fill="none" stroke="#3b3b55" stroke-width="42" stroke-linejoin="round"/><path d="M60 100c0-50 60-70 110-60s90 20 90 60-50 50-100 50-100 10-100-50z" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12"/><g transform="translate(150 134) rotate(-8)"><rect x="-10" y="-18" width="20" height="36" rx="7" fill="#ff4d6d"/><rect x="-6" y="-8" width="12" height="10" rx="3" fill="#1a1033"/></g><g transform="translate(228 92) rotate(40)"><rect x="-10" y="-18" width="20" height="36" rx="7" fill="#5aa8ff"/></g></svg>',
 mount(box,api){
  const VW=560,VH=420,s=SH.stage(box,VW,VH,{vh:62}),c=s.c;
  if(!document.getElementById('rrcss')){const st=document.createElement('style');st.id='rrcss';st.textContent='.rrbar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center;margin-bottom:10px}.rrl{display:flex;gap:6px;flex-wrap:wrap}.rrl button{min-height:40px;min-width:44px;padding:0 10px;background:var(--panel);color:var(--soft);box-shadow:inset 0 0 0 1px var(--line);font-size:15px;line-height:1.1}.rrl button.on{background:#fff;color:#1a1033}.rrl button small{display:block;font-size:10px;color:#e0a800}.rrpad{display:flex;gap:12px;justify-content:center;margin-top:12px;touch-action:none;user-select:none;-webkit-user-select:none}.rrpad button{height:74px;min-width:96px;flex:1;max-width:190px;font-size:34px;border-radius:20px;background:var(--panel);color:#fff;box-shadow:inset 0 0 0 2px var(--line),0 5px 0 rgba(0,0,0,.3);touch-action:none}.rrpad button small{font-size:13px;display:block;font-weight:800;margin-top:-4px}.rrpad button.on{background:#fff;color:#1a1033;transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.3)}.rrpad .bo{background:linear-gradient(#ffb43a,#ff7a2f);color:#2a1200;flex:1.4}';document.head.appendChild(st)}
  const bar=document.createElement('div');bar.className='rrbar';box.insertBefore(bar,s.el);
  const dbox=document.createElement('span'),lbox=document.createElement('div');lbox.className='rrl';bar.appendChild(dbox);bar.appendChild(lbox);
  const pad=document.createElement('div');pad.className='rrpad';pad.innerHTML='<button type="button" data-k="L" aria-label="links">◀<small>links</small></button><button type="button" class="bo" data-k="B" aria-label="Boost">⚡<small>Boost</small></button><button type="button" data-k="R" aria-label="rechts">▶<small>rechts</small></button>';box.appendChild(pad);
  let dif=SH.getDiff('rennen'),lvl=0,B,cars,me,mode='ready',cd=0,tm=0,raf=0,last=0,gone=false,keys={},hold={L:new Set(),R:new Set(),B:new Set()},pk=[],parts=[],place=0,shake=0;
  const best=()=>SH.store.get('rr.'+dif,{}),fmt=ms=>{const t=Math.round(ms),m=Math.floor(t/60000),sx=Math.floor(t%60000/1000),d=Math.floor(t%1000/100);return m+':'+String(sx).padStart(2,'0')+'.'+d};
  function chips(){const b=best();lbox.innerHTML=TR.map((t,i)=>`<button data-l="${i}" class="${i===lvl?'on':''}" aria-label="Kurs ${i+1}: ${t.name}">${i+1}<small>${b[i]?fmt(b[i]):'&nbsp;'}</small></button>`).join('')}
  lbox.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){SH.click();load(+b.dataset.l)}});
  const AIC=['#5aa8ff','#7be36a','#ffd23f'];
  function load(i){lvl=Math.max(0,Math.min(TR.length-1,i));B=build(TR[lvl]);const vm=VMAX[dif];
    cars=[];const slots=[[-1,-34],[-2,34],[-3,-34],[-4,34]];
    slots.forEach(([k,o],j)=>{const k2=mkCar(B,k*7,o);k2.me=j===3;k2.col=j===3?null:AIC[j];k2.fac=j===3?1:AIF[dif][j]*(.98+Math.random()*.04);k2.lane=o*.6;cars.push(k2)});
    me=cars[3];pk=B.pick.map(idx=>({idx,lane:(Math.random()*2-1)*50,got:0}));parts=[];place=4;mode='ready';tm=0;cd=0;
    for(const k in hold)hold[k].clear();chips();
    s.show('Kurs '+(lvl+1)+': '+B.name,'3 Runden. Das Gas kommt von allein. Lenke links und rechts und sammle ⚡ für den Boost. Wer zuerst fertig ist, gewinnt!',[['Los geht’s!',()=>{s.hide();mode='count';cd=3.2;last=performance.now();SH.tone(440,.1,'square',.06)}]]);draw(0)}
  const rank=()=>{const l=cars.slice().sort((a,b)=>b.fin-a.fin||b.prog-a.prog||(a.fin&&b.fin?a.t-b.t:0));return l}
  function update(dt){
    if(mode==='count'){const p=Math.ceil(cd);cd-=dt;if(Math.ceil(cd)!==p&&cd>0)SH.tone(440,.1,'square',.06);if(cd<=0){mode='race';tm=0;SH.tone(880,.25,'square',.08)}return}
    if(mode!=='race'&&mode!=='done')return;
    const vm=VMAX[dif];if(mode==='race')tm+=dt*1000;
    const L=keys.ArrowLeft||keys.KeyA||hold.L.size>0,R=keys.ArrowRight||keys.KeyD||hold.R.size>0,Bo=keys.Space||keys.ArrowUp||keys.KeyW||hold.B.size>0;
    for(const k of cars){const fm=vm*(k.me?1:k.fac);
      if(k.me){stepCar(B,k,(R?1:0)-(L?1:0),Bo&&!k.fin,dt,fm)}
      else{const st=bot(B,k,fm,k.lane);stepCar(B,k,st,!k.fin&&k.en>25&&Math.random()<.003*dt*60?true:false,dt,fm);if(k.en<100&&!k.boosting)k.en=Math.min(100,k.en+dt*2)}
      if(!k.fin&&k.prog>=B.laps*N){k.fin=1;k.t=tm;k.place=cars.filter(z=>z.fin).length}
      if(k.fin&&!k.me){k.a+=0}
    }
    /* Zusammenstöße */
    for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<34&&d>.01){const o=(34-d)/2,ux=dx/d,uy=dy/d;a.x-=ux*o;a.y-=uy*o;b.x+=ux*o;b.y+=uy*o;if(a.me||b.me){shake=.12;SH.tone(140,.06,'square',.05)}}}
    /* Blitze */
    for(const q of pk){if(q.got>0){q.got-=dt;continue}const p=B.c[q.idx],nx=-Math.sin(p.a),ny=Math.cos(p.a),px=p.x+nx*q.lane,py=p.y+ny*q.lane;
      for(const k of cars)if(Math.hypot(k.x-px,k.y-py)<34){q.got=6;k.en=Math.min(100,k.en+30);if(k.me){SH.tone(990,.08,'triangle',.08,1480);for(let z=0;z<8;z++)parts.push({x:px,y:py,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,l:.5})}}}
    for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}parts=parts.filter(p=>p.l>0);shake=Math.max(0,shake-dt);
    if(me.boosting&&Math.random()<.6)parts.push({x:me.x-Math.cos(me.a)*18,y:me.y-Math.sin(me.a)*18,vx:-Math.cos(me.a)*120+(Math.random()-.5)*60,vy:-Math.sin(me.a)*120+(Math.random()-.5)*60,l:.35,f:1});
    if(mode==='race'){place=rank().indexOf(me)+1;if(me.fin){mode='done';setTimeout(finish,600)}}
    else{ /* Spieler fertig: andere fahren weiter */ }}
  function finish(){if(gone)return;const pl=me.place,t=Math.round(me.t),b=best();if(pl===1&&(!b[lvl]||t<b[lvl])){b[lvl]=t;SH.store.set('rr.'+dif,b)}chips();if(pl<=3)SH.jingle();
    const fk=Math.round((8+lvl*3+(5-pl)*4)*{l:.6,m:1,s:1.5}[dif]),nxt=lvl<TR.length-1;
    api.finish({board:SH.bid('rr'+lvl,dif),boardName:'Rundenrausch: '+B.name+' · '+SH.dname(dif),score:Math.max(1,1000000-t+(5-pl)*0-(pl-1)*8000),label:'Platz '+pl+' · '+fmt(t),headline:pl===1?'Du hast gewonnen!':pl===2?'Fast gewonnen!':pl===3?'Auf dem Treppchen!':'Noch eine Runde?',funken:fk},()=>load(lvl),nxt&&pl<=2?['Nächster Kurs',()=>load(lvl+1)]:null)}
  /* Zeichnen */
  function car(x,y,a,col,isMe,t,k){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.roundRect?c.roundRect(-13,-20,30,46,9):c.rect(-13,-20,30,46);c.fill();
    c.fillStyle='#15102a';for(const sx of[-1,1])for(const sy of[-12,12]){c.fillRect(sx*13-(sx>0?0:4),sy-6,4,12)}
    c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(-11,-21,22,42,9):c.rect(-11,-21,22,42);c.fill();
    c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-3,-19,6,38);c.fillStyle='rgba(20,10,40,.6)';c.beginPath();c.roundRect?c.roundRect(-8,-8,16,12,4):c.rect(-8,-8,16,12);c.fill();
    c.fillStyle='#fff6c0';c.fillRect(-9,-22,5,3);c.fillRect(4,-22,5,3);if(k&&k.boosting){c.fillStyle='#ffb43a';c.beginPath();c.moveTo(-6,21);c.lineTo(0,21+14+Math.random()*8);c.lineTo(6,21);c.fill()}
    c.restore()}
  const view={rot:0};
  function draw(now){s.begin();const t=now/1000;c.clearRect(0,0,VW,VH);
    const T=B.col,cx=me.x,cy=me.y;view.rot=-(me.a+Math.PI/2);
    c.fillStyle=T[0];c.fillRect(0,0,VW,VH);
    c.save();if(shake)c.translate((Math.random()-.5)*8,(Math.random()-.5)*8);c.translate(VW/2,VH*.68);c.rotate(view.rot);c.translate(-cx,-cy);
    /* Gras-Muster */
    c.fillStyle=T[1];const gs=220,gx0=Math.floor((cx-700)/gs)*gs,gy0=Math.floor((cy-700)/gs)*gs;for(let x=gx0;x<cx+700;x+=gs)for(let y=gy0;y<cy+700;y+=gs)if(((x/gs+y/gs)&1)===0)c.fillRect(x,y,gs,gs);
    const path=()=>{c.beginPath();B.c.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath()};
    c.lineJoin='round';path();c.strokeStyle='#ffffff';c.lineWidth=HALF*2+16;c.stroke();
    path();c.strokeStyle='#ff4d6d';c.lineWidth=HALF*2+16;c.setLineDash([40,40]);c.stroke();c.setLineDash([]);
    path();c.strokeStyle='#3d3d5c';c.lineWidth=HALF*2;c.stroke();
    path();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;c.setLineDash([34,34]);c.stroke();c.setLineDash([]);
    /* Startlinie */
    const p0=B.c[0];c.save();c.translate(p0.x,p0.y);c.rotate(p0.a);for(let i=0;i<8;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)&1?'#fff':'#15102a';c.fillRect(j*12-12,-HALF+i*(HALF*2/8),12,HALF*2/8)}c.restore();
    /* Blitze */
    for(const q of pk){if(q.got>0)continue;const p=B.c[q.idx],px=p.x-Math.sin(p.a)*q.lane,py=p.y+Math.cos(p.a)*q.lane;c.save();c.translate(px,py);c.rotate(-view.rot);const sc=1+Math.sin(t*6+q.idx)*.1;c.scale(sc,sc);c.fillStyle='#ffd23f';c.shadowColor='#ffd23f';c.shadowBlur=14;c.beginPath();c.moveTo(4,-18);c.lineTo(-10,3);c.lineTo(-1,3);c.lineTo(-5,18);c.lineTo(10,-3);c.lineTo(1,-3);c.closePath();c.fill();c.restore()}
    for(const p of parts){c.globalAlpha=Math.max(0,p.l*2);c.fillStyle=p.f?'#ffb43a':'#ffd23f';c.beginPath();c.arc(p.x,p.y,p.f?5:4,0,7);c.fill()}c.globalAlpha=1;
    const sk=SH.skin(),cols=SH.skinCols(sk,t);
    for(const k of cars){if(k.me)continue;car(k.x,k.y,k.a,k.col,false,t,k)}
    car(me.x,me.y,me.a,cols[1],true,t,me);
    c.save();c.translate(me.x,me.y);c.rotate(-view.rot);SH.hero(c,0,0,10,sk,{t,look:[0,-1]});c.restore();
    c.restore();
    /* HUD */
    c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect?c.roundRect(10,10,176,64,12):c.rect(10,10,176,64);c.fill();c.fillStyle='#fff';c.font='400 26px "Lilita One",Nunito';c.textBaseline='middle';c.fillText('Platz '+place+'/4',22,31);
    const lp=Math.min(B.laps,Math.max(1,Math.floor(Math.max(0,me.prog)/N)+1));c.font='700 15px Nunito';c.fillStyle='#ffd23f';c.fillText('Runde '+lp+'/'+B.laps+' · '+fmt(tm),22,58);
    c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.roundRect?c.roundRect(VW-170,10,160,26,10):c.rect(VW-170,10,160,26);c.fill();c.fillStyle='#3a3a5a';c.fillRect(VW-162,17,144,12);const g=c.createLinearGradient(VW-162,0,VW-18,0);g.addColorStop(0,'#ffd23f');g.addColorStop(1,'#ff7a2f');c.fillStyle=g;c.fillRect(VW-162,17,144*me.en/100,12);
    if(me.off>HALF&&mode==='race'){c.fillStyle='#ff9ab0';c.font='800 16px Nunito';c.textAlign='center';c.fillText('Zurück auf die Strecke!',VW/2,VH-24);c.textAlign='left'}
    if(mode==='count'){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,VW,VH);c.fillStyle='#ffd23f';c.font='400 120px "Lilita One",Nunito';c.textAlign='center';c.fillText(String(Math.max(1,Math.ceil(cd))),VW/2,VH/2);c.textAlign='left'}
    if(mode==='race'&&tm<900){c.fillStyle='#7be36a';c.font='400 90px "Lilita One",Nunito';c.textAlign='center';c.fillText('LOS!',VW/2,VH/2);c.textAlign='left'}
    /* Rückspiegel-Hinweis: Mini-Karte */
    const mw=84,mh=64,mx=VW-mw-12,my=VH-mh-12;c.fillStyle='rgba(0,0,0,.35)';c.fillRect(mx,my,mw,mh);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of B.c){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)}
    const sc=Math.min((mw-10)/(x1-x0),(mh-10)/(y1-y0)),tx=x=>mx+5+(x-x0)*sc+((mw-10)-(x1-x0)*sc)/2,ty=y=>my+5+(y-y0)*sc+((mh-10)-(y1-y0)*sc)/2;c.strokeStyle='#8a86b0';c.lineWidth=3;c.beginPath();B.c.forEach((p,i)=>i?c.lineTo(tx(p.x),ty(p.y)):c.moveTo(tx(p.x),ty(p.y)));c.closePath();c.stroke();
    for(const k of cars){c.fillStyle=k.me?'#ff4d6d':k.col;c.beginPath();c.arc(tx(k.x),ty(k.y),k.me?4:3,0,7);c.fill()}
    if(mode==='race'||mode==='ready'){c.fillStyle='rgba(255,255,255,.1)';c.fillRect(0,0,VW/2,VH);c.fillRect(VW/2,0,VW/2,VH);c.fillStyle='rgba(255,255,255,.35)';c.font='400 30px "Lilita One",Nunito';c.textAlign='center';c.fillText('◀',VW*.1,VH/2);c.fillText('▶',VW*.9,VH/2);c.textAlign='left'}}
  /* Eingabe */
  const setH=(e,on)=>{const k=e.target.closest&&e.target.closest('[data-k]');return k};
  s.cv.style.touchAction='none';
  s.cv.addEventListener('pointerdown',e=>{e.preventDefault();s.cv.setPointerCapture&&s.cv.setPointerCapture(e.pointerId);const p=s.pos(e);hold[p.x<VW/2?'L':'R'].add(e.pointerId)});
  const rel=e=>{hold.L.delete(e.pointerId);hold.R.delete(e.pointerId)};s.cv.addEventListener('pointerup',rel);s.cv.addEventListener('pointercancel',rel);s.cv.addEventListener('lostpointercapture',rel);
  pad.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');hold[b.dataset.k].add(e.pointerId)});
  const relp=e=>{const b=e.target.closest&&e.target.closest('button');if(!b)return;hold[b.dataset.k].delete(e.pointerId);if(!hold[b.dataset.k].size)b.classList.remove('on')};
  for(const ev of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,relp);pad.addEventListener('contextmenu',e=>e.preventDefault());
  function loop(){cancelAnimationFrame(raf);if(gone)return;raf=requestAnimationFrame(function f(now){if(gone)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;update(dt);draw(now);raf=requestAnimationFrame(f)})}
  SH.diffBar(dbox,'rennen',d=>{dif=d;load(lvl)});
  s.onfit=()=>draw(performance.now());
  load(0);loop();
  return{key(e,down){if(['ArrowLeft','ArrowRight','ArrowUp','KeyA','KeyD','KeyW','Space'].includes(e.code)){keys[e.code]=down;e.preventDefault&&e.preventDefault()}},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);s.ro&&s.ro.disconnect()}};
 }});
}
