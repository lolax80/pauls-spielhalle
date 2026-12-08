/* Neue Einzelspiele I: Lichtschalter, Farbflut, Zahlenschieber, Eisrutsche, Minensuche. Gemeinsamer Baukasten SH.solo */
{
SH.solo=function(def,build){SH.add(Object.assign({boards:[{id:def.id,name:def.name}]},def,{mount(box,api){
 const W=def.w,H=def.h,s=SH.stage(box,W,H,{vh:def.vh||66}),c=s.c;let dif=SH.getDiff(def.id),gone=false,raf=0;
 const g={s,c,W,H,api,over:false,dif:()=>dif,D:(l,m,h)=>({l,m,s:h})[dif],
  txt(t,x,y,sz,col,al){c.font='400 '+sz+'px "Lilita One",Nunito,sans-serif';c.textAlign=al||'center';c.fillStyle=col||'#fff';c.fillText(t,x,y)},
  rr(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()},
  end(score,label,headline,funken,again){g.over=true;api.finish({board:score>0?SH.bid(def.id,dif):null,boardName:def.name+' · '+SH.dname(dif),score:Math.max(0,Math.round(score)),label,headline,funken},again||g.reset)},
  intro(text,btn,fn){s.show(def.name,text,[[btn||'Los geht’s!',()=>{s.hide();fn&&fn()}]])},
  tap(fn){s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;fn(s.pos(e),e)})}};
 SH.diffBar(box,def.id,d=>{dif=d;g.reset&&g.reset()});
 build(g);
 const f=now=>{if(gone)return;const dt=Math.min(.05,(now-(g.last||now))/1000);g.last=now;g.upd&&g.upd(dt);s.begin();g.draw&&g.draw(now/1000);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
 s.onfit=()=>{s.begin();g.draw&&g.draw(performance.now()/1000)};
 g.reset&&g.reset();
 return{key(e,d){g.key&&g.key(e,d)},pause(){},sound(){},stop(){gone=true;cancelAnimationFrame(raf);g.stop&&g.stop();s.ro&&s.ro.disconnect()}}}}))};
const solo=SH.solo,A=(svg,bg)=>'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="'+bg+'"/>'+svg+'</svg>';
const BG='#14183a';
const fmt=t=>{t=Math.floor(t);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};

/* 1) Lichtschalter */
solo({id:'lichtaus',name:'Lichtschalter',color:'#ffd23f',tag:'Puzzle',cat:'denken',w:360,h:470,
 desc:'Mach alle Lichter aus! Aber jeder Schalter dreht auch die Nachbarlichter um. Ein kniffliges Denkrätsel.',
 help:'Tippe auf ein Licht. Es wechselt zwischen an und aus, und seine vier Nachbarn (oben, unten, links, rechts) auch. Schaffst du es, alle Lichter auszumachen? Weniger Züge und weniger Zeit geben mehr Punkte. Mit „Neues Rätsel“ bekommst du ein anderes.',
 art:A('<g>'+[0,1,2].map(r=>[0,1,2].map(c=>'<circle cx="'+(110+c*50)+'" cy="'+(40+r*50)+'" r="18" fill="'+((r+c)%2?'#ffd23f':'#2a2f66')+'"/>').join('')).join('')+'</g>',BG)},
 g=>{let N,b,moves,t,cs,X0,Y0=96;
  g.reset=()=>{N=g.D(3,4,5);cs=Math.floor(320/N);X0=(g.W-N*cs)/2;b=Array.from({length:N},()=>Array(N).fill(false));const press=(r,c)=>{for(const[dr,dc]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const a=r+dr,d=c+dc;if(a>=0&&d>=0&&a<N&&d<N)b[a][d]=!b[a][d]}};
   do{b.forEach(r=>r.fill(false));for(let i=0;i<N*N+3;i++)if(Math.random()<.5)press(Math.floor(Math.random()*N),Math.floor(Math.random()*N))}while(b.every(r=>r.every(x=>!x)));g.press=press;moves=0;t=0;g.over=false;g.intro('Mach alle Lichter aus! Ein Tipp dreht das Licht und seine Nachbarn um.','Los geht’s!')};
  g.tap(p=>{if(g.over||g.s.shown())return;const c=Math.floor((p.x-X0)/cs),r=Math.floor((p.y-Y0)/cs);if(p.y>Y0+N*cs+10&&p.y<Y0+N*cs+60){g.reset();return}if(r<0||c<0||r>=N||c>=N)return;g.press(r,c);moves++;SH.tone(b[r][c]?700:400,.05,'square',.04);
   if(b.every(r=>r.every(x=>!x))){g.over=true;SH.jingle();setTimeout(()=>g.end((1500-moves*40-Math.floor(t)*5)*N/4,moves+' Züge · '+fmt(t),'Alles dunkel!',8+N*2),500)}});
  g.upd=dt=>{if(!g.over&&!g.s.shown())t+=dt};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Züge '+moves+'  ·  Zeit '+fmt(t),180,52,24);
   for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*cs,y=Y0+r*cs,on=b[r][q];g.rr(x+4,y+4,cs-8,cs-8,14,on?'#ffd23f':'#262b5e');if(on){c.globalAlpha=.3;g.rr(x,y,cs,cs,18,'#ffd23f');c.globalAlpha=1;c.fillStyle='#fff';c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.12,0,7);c.fill()}else{c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=3;c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.14,0,7);c.stroke()}}
   g.rr(110,Y0+N*cs+16,140,40,20,'rgba(255,255,255,.12)');g.txt('Neues Rätsel',180,Y0+N*cs+43,18,'#fff')}});

/* 2) Farbflut */
solo({id:'flut',name:'Farbflut',color:'#2fd2a0',tag:'Puzzle',cat:'denken',w:360,h:500,
 desc:'Färbe das ganze Feld in einer Farbe, aber nur mit wenigen Zügen. Von der Ecke aus flutet die Farbe immer weiter.',
 help:'Die Farbfläche links oben gehört dir. Tippe unten auf eine Farbe: Deine Fläche nimmt diese Farbe an und schluckt alle angrenzenden Felder in derselben Farbe. Schaffst du es, das ganze Feld im Zugrahmen zu füllen? Je weniger Züge, desto mehr Punkte.',
 art:A('<g>'+[0,1,2,3,4].map(r=>[0,1,2,3,4,5].map(c=>'<rect x="'+(70+c*30)+'" y="'+(20+r*28)+'" width="28" height="26" rx="4" fill="'+['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff'][(r*3+c*2+(r>1?1:0))%5]+'"/>').join('')).join('')+'</g>',BG)},
 g=>{const COL=['#ff4d6d','#ffd23f','#2fd27a','#5aa8ff','#b46bff','#ff9f1c'];let N,K,LIM,b,moves,cs,X0,Y0=84;
  const fill=(nc)=>{const old=b[0][0];if(old===nc)return false;const st=[[0,0]],seen=new Set(['0,0']);while(st.length){const[r,c]=st.pop();b[r][c]=nc;for(const[dr,dc]of[[0,1],[1,0],[0,-1],[-1,0]]){const a=r+dr,d=c+dc,k=a+','+d;if(a>=0&&d>=0&&a<N&&d<N&&!seen.has(k)&&b[a][d]===old){seen.add(k);st.push([a,d])}}}return true};
  const done=()=>b.every(r=>r.every(x=>x===b[0][0]));
  const part=()=>{const st=[[0,0]],seen=new Set(['0,0']),v=b[0][0];while(st.length){const[r,c]=st.pop();for(const[dr,dc]of[[0,1],[1,0],[0,-1],[-1,0]]){const a=r+dr,d=c+dc,k=a+','+d;if(a>=0&&d>=0&&a<N&&d<N&&!seen.has(k)&&b[a][d]===v){seen.add(k);st.push([a,d])}}}return seen.size};
  g.reset=()=>{N=g.D(9,11,13);K=g.D(4,5,6);LIM=g.D(18,22,30);cs=Math.floor(305/N);X0=(g.W-N*cs)/2;b=Array.from({length:N},()=>Array.from({length:N},()=>Math.floor(Math.random()*K)));moves=0;g.over=false;g.intro('Färbe alles in einer Farbe. Du hast '+LIM+' Züge.')};
  g.tap(p=>{if(g.over||g.s.shown())return;const w=Math.min(52,(g.W-20)/K-6),x0=(g.W-(K*(w+6)-6))/2;for(let i=0;i<K;i++){const x=x0+i*(w+6);if(p.x>=x&&p.x<=x+w&&p.y>g.H-90&&p.y<g.H-30){if(fill(i)){moves++;SH.tone(300+i*80,.06,'triangle',.05);
     if(done()){g.over=true;SH.jingle();setTimeout(()=>g.end(500+(LIM-moves)*60+(K-4)*60,moves+' von '+LIM+' Zügen','Alles geflutet!',10+K),400)}else if(moves>=LIM){g.over=true;setTimeout(()=>g.end(Math.floor(part()*400/(N*N)),Math.round(part()*100/(N*N))+' % gefüllt','Fast geschafft!',3),400)}}return}}});
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Züge '+moves+' / '+LIM,180,52,24,moves>=LIM-3?'#ff9f5a':'#fff');
   for(let r=0;r<N;r++)for(let q=0;q<N;q++){c.fillStyle=COL[b[r][q]];c.fillRect(X0+q*cs,Y0+r*cs,cs-1,cs-1)}
   const w=Math.min(52,(g.W-20)/K-6),x0=(g.W-(K*(w+6)-6))/2;for(let i=0;i<K;i++){g.rr(x0+i*(w+6),g.H-90,w,60,14,COL[i]);if(b[0][0]===i){c.strokeStyle='#fff';c.lineWidth=4;c.stroke()}}}});

/* 3) Zahlenschieber */
solo({id:'schieber',name:'Zahlenschieber',color:'#5aa8ff',tag:'Puzzle',cat:'denken',w:360,h:470,
 desc:'Schiebe die Kacheln in die richtige Reihenfolge von 1 bis zum Ende. Der Klassiker unter den Schiebepuzzles.',
 help:'Tippe auf eine Kachel in der Reihe oder Spalte der Lücke: Alle Kacheln dazwischen rutschen nach. Sortiere die Zahlen von links oben nach rechts unten, die Lücke bleibt unten rechts. Mit weniger Zügen und weniger Zeit gibt es mehr Punkte.',
 art:A('<g>'+[0,1,2].map(r=>[0,1,2].map(c=>r*3+c<8?'<rect x="'+(100+c*44)+'" y="'+(25+r*44)+'" width="40" height="40" rx="8" fill="#5aa8ff"/><text x="'+(120+c*44)+'" y="'+(53+r*44)+'" font-size="22" fill="#fff" text-anchor="middle" font-family="sans-serif">'+(r*3+c+1)+'</text>':'').join('')).join('')+'</g>',BG)},
 g=>{let N,b,moves,t,cs,X0,Y0=92;
  g.reset=()=>{N=g.D(3,4,5);cs=Math.floor(330/N);X0=(g.W-N*cs)/2;b=[];for(let i=0;i<N*N;i++)b.push((i+1)%(N*N));let e=N*N-1,last=-1;for(let k=0;k<N*N*N*14;k++){const r=Math.floor(e/N),c=e%N,o=[];if(r>0)o.push(e-N);if(r<N-1)o.push(e+N);if(c>0)o.push(e-1);if(c<N-1)o.push(e+1);const m=o.filter(x=>x!==last),n=m[Math.floor(Math.random()*m.length)];last=e;b[e]=b[n];b[n]=0;e=n}
   if(b.every((v,i)=>v===(i+1)%(N*N)))return g.reset();moves=0;t=0;g.over=false;g.intro('Sortiere die Zahlen. Tippe auf eine Kachel neben der Lücke.')};
  g.tap(p=>{if(g.over||g.s.shown())return;const c=Math.floor((p.x-X0)/cs),r=Math.floor((p.y-Y0)/cs);if(r<0||c<0||r>=N||c>=N)return;const e=b.indexOf(0),er=Math.floor(e/N),ec=e%N;if(r!==er&&c!==ec)return;if(r===er&&c===ec)return;
   if(r===er){const d=c>ec?1:-1;for(let x=ec;x!==c;x+=d)b[er*N+x]=b[er*N+x+d]}else{const d=r>er?1:-1;for(let y=er;y!==r;y+=d)b[y*N+ec]=b[(y+d)*N+ec]}b[r*N+c]=0;moves++;SH.tone(420,.04,'square',.04);
   if(b.every((v,i)=>v===(i+1)%(N*N))){g.over=true;SH.jingle();setTimeout(()=>g.end(N*N*N*60-moves*12-t*6+100,moves+' Züge · '+fmt(t),'Sortiert!',8+N*3),400)}});
  g.upd=dt=>{if(!g.over&&!g.s.shown())t+=dt};
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Züge '+moves+'  ·  Zeit '+fmt(t),180,52,24);
   for(let i=0;i<N*N;i++){const v=b[i];if(!v)continue;const x=X0+(i%N)*cs,y=Y0+Math.floor(i/N)*cs,ok=v===i+1;g.rr(x+3,y+3,cs-6,cs-6,12,ok?'#2fd27a':'#3b5fcf');g.txt(String(v),x+cs/2,y+cs/2+cs*.14,cs*.42)}}});

/* 4) Eisrutsche */
solo({id:'eis',name:'Eisrutsche',color:'#7fdcff',tag:'Puzzle',cat:'denken',w:360,h:500,
 desc:'Ein Pinguin rutscht auf dem Eis, bis er gegen einen Felsen stößt. Finde den Weg zum Fisch!',
 help:'Wische in eine Richtung (oder nutze die Pfeiltasten): Der Pinguin rutscht, bis er gegen einen Felsen oder den Rand stößt. Erreiche den Fisch. Es gibt 5 Rätsel hintereinander. Je weniger Züge du brauchst, desto mehr Punkte. „R“ oder der Knopf unten startet das Rätsel neu.',
 art:A('<g>'+[0,1,2,3,4].map(r=>[0,1,2,3,4,5].map(c=>'<rect x="'+(70+c*30)+'" y="'+(15+r*30)+'" width="28" height="28" rx="4" fill="'+((r*7+c*3)%11==0?'#44546a':'#bfeaff')+'"/>').join('')).join('')+'</g><circle cx="100" cy="45" r="11" fill="#223"/><path d="M230 130l16-8v16z" fill="#ff9f5a"/>',BG)},
 g=>{let N,rock,pos,goal,par,moves,lvl,total,anim=null;const Y0=96,LV=5;
  const slide=(p,d,rk)=>{let x=p[0],y=p[1],seen=false;for(;;){const nx=x+d[0],ny=y+d[1];if(nx<0||ny<0||nx>=N||ny>=N||rk[ny*N+nx])break;x=nx;y=ny;if(x===goal[0]&&y===goal[1]){seen=true;break}}return{x,y,win:seen}};
  const DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
  const bfs=(st,rk)=>{const seen=new Set([st.join()]),q=[[st[0],st[1],0]];while(q.length){const[x,y,k]=q.shift();for(const d of DIRS){const r=slide([x,y],d,rk);if(r.win)return k+1;if(r.x===x&&r.y===y)continue;const key=r.x+','+r.y;if(!seen.has(key)){seen.add(key);q.push([r.x,r.y,k+1])}}}return -1};
  function gen(){const mn=g.D(3,4,5);for(let tr=0;tr<600;tr++){rock=Array(N*N).fill(false);for(let i=0;i<N*N;i++)if(Math.random()<.2)rock[i]=true;const f=()=>{for(;;){const x=Math.floor(Math.random()*N),y=Math.floor(Math.random()*N);if(!rock[y*N+x])return[x,y]}};pos=f();goal=f();if(pos[0]===goal[0]&&pos[1]===goal[1])continue;const k=bfs(pos,rock);if(k>=mn&&k<=13){par=k;return}}par=-1;rock=Array(N*N).fill(false);pos=[0,0];goal=[N-1,N-1];par=bfs(pos,rock)}
  function next(){gen();moves=0;anim=null}
  g.reset=()=>{N=g.D(7,8,9);lvl=0;total=0;g.over=false;next();g.intro('Rutsche zum Fisch! Wische in eine Richtung.')};
  const go=di=>{if(g.over||g.s.shown()||anim)return;const r=slide(pos,DIRS[di],rock);if(r.x===pos[0]&&r.y===pos[1])return;anim={from:pos.slice(),to:[r.x,r.y],t0:performance.now(),win:r.win};moves++;SH.tone(500,.1,'sine',.05,300)};
  g.upd=()=>{if(anim&&performance.now()-anim.t0>(Math.abs(anim.to[0]-anim.from[0])+Math.abs(anim.to[1]-anim.from[1]))*45+80){pos=anim.to;const w=anim.win;anim=null;if(w){total+=Math.max(10,100-(moves-par)*15);lvl++;SH.jingle();if(lvl>=LV){g.over=true;setTimeout(()=>g.end(total,LV+' Rätsel geschafft','Eisprofi!',12+LV),500)}else next()}}};
  let sx=0,sy=0,sd=false;g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov'))return;const p=g.s.pos(e);if(p.y>g.H-60&&p.x>110&&p.x<250){moves=0;anim=null;return}sx=p.x;sy=p.y;sd=true});
  g.s.el.addEventListener('pointerup',e=>{if(!sd)return;sd=false;const p=g.s.pos(e),dx=p.x-sx,dy=p.y-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;go(Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3))});
  g.key=(e,d)=>{if(!d)return;const m={ArrowRight:0,KeyD:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowUp:3,KeyW:3}[e.code];if(m!=null){e.preventDefault&&e.preventDefault();go(m)}else if(e.code==='KeyR'){moves=0;anim=null}};
  g.draw=()=>{const c=g.c,cs=Math.floor(330/N),X0=(g.W-N*cs)/2;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);g.txt('Rätsel '+(lvl+1)+' / '+LV+'  ·  Züge '+moves+' (Ziel '+par+')',180,52,20);
   for(let r=0;r<N;r++)for(let q=0;q<N;q++){const x=X0+q*cs,y=Y0+r*cs;g.rr(x+1,y+1,cs-2,cs-2,6,rock[r*N+q]?'#44546a':'#bfeaff');if(rock[r*N+q]){g.rr(x+5,y+5,cs-10,cs-10,5,'#5c6f8a')}}
   const gx=X0+goal[0]*cs+cs/2,gy=Y0+goal[1]*cs+cs/2;c.fillStyle='#ff9f5a';c.beginPath();c.ellipse(gx,gy,cs*.32,cs*.2,0,0,7);c.fill();c.beginPath();c.moveTo(gx+cs*.28,gy);c.lineTo(gx+cs*.46,gy-cs*.18);c.lineTo(gx+cs*.46,gy+cs*.18);c.fill();c.fillStyle='#222';c.fillRect(gx-cs*.2,gy-cs*.06,3,3);
   let px=pos[0],py=pos[1];if(anim){const k=Math.min(1,(performance.now()-anim.t0)/((Math.abs(anim.to[0]-anim.from[0])+Math.abs(anim.to[1]-anim.from[1]))*45+80));px=anim.from[0]+(anim.to[0]-anim.from[0])*k;py=anim.from[1]+(anim.to[1]-anim.from[1])*k}
   const x=X0+px*cs+cs/2,y=Y0+py*cs+cs/2;c.fillStyle='#1c2440';c.beginPath();c.ellipse(x,y,cs*.34,cs*.4,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x,y+cs*.06,cs*.2,cs*.28,0,0,7);c.fill();c.fillStyle='#ff9f5a';c.beginPath();c.moveTo(x-4,y-cs*.12);c.lineTo(x+4,y-cs*.12);c.lineTo(x,y-cs*.04);c.fill();c.fillStyle='#fff';c.fillRect(x-cs*.16,y-cs*.22,4,4);c.fillRect(x+cs*.1,y-cs*.22,4,4);
   g.rr(110,g.H-52,140,38,19,'rgba(255,255,255,.12)');g.txt('Neu starten (R)',180,g.H-27,17)}});

/* 5) Minensuche */
solo({id:'minen1',name:'Minensuche',color:'#8aa0c8',tag:'Denken',cat:'denken',w:360,h:520,
 desc:'Finde alle sicheren Felder, ohne eine Mine zu berühren. Die Zahlen verraten dir, wo Gefahr lauert.',
 help:'Tippe auf ein Feld, um es aufzudecken. Eine Zahl zeigt, wie viele Minen in den 8 Feldern ringsum liegen. Mit dem Fahnen-Knopf (🚩) setzt du Markierungen auf vermutete Minen; du kannst auch lange auf ein Feld drücken. Der erste Zug ist immer sicher. Alle sicheren Felder offen = gewonnen.',
 art:A('<g>'+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>'<rect x="'+(70+c*36)+'" y="'+(20+r*34)+'" width="33" height="31" rx="5" fill="'+((r+c)%3==0?'#2a3560':'#5b6c9e')+'"/>').join('')).join('')+'</g><text x="142" y="75" font-size="20" fill="#5aa8ff" font-family="sans-serif" text-anchor="middle">1</text><circle cx="214" cy="109" r="9" fill="#ff4d6d"/>',BG)},
 g=>{let R,Cn,M,mine,st,num,started,t,left,flagMode,cs,X0,Y0=78,press=null;
  const nb=(r,c,f)=>{for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if((dr||dc)&&r+dr>=0&&c+dc>=0&&r+dr<R&&c+dc<Cn)f(r+dr,c+dc)};
  g.reset=()=>{Cn=g.D(8,9,10);R=g.D(10,12,13);M=g.D(10,20,30);cs=Math.min(Math.floor(340/Cn),Math.floor((g.H-Y0-72)/R));X0=(g.W-Cn*cs)/2;mine=Array.from({length:R},()=>Array(Cn).fill(false));st=Array.from({length:R},()=>Array(Cn).fill(0));num=Array.from({length:R},()=>Array(Cn).fill(0));started=false;t=0;left=R*Cn-M;flagMode=false;g.over=false;g.intro('Decke sichere Felder auf. Der erste Zug ist immer sicher.')};
  const place=(r0,c0)=>{let k=0;while(k<M){const r=Math.floor(Math.random()*R),c=Math.floor(Math.random()*Cn);if(mine[r][c]||Math.abs(r-r0)<=1&&Math.abs(c-c0)<=1)continue;mine[r][c]=true;k++}for(let r=0;r<R;r++)for(let c=0;c<Cn;c++){let n=0;nb(r,c,(a,d)=>{if(mine[a][d])n++});num[r][c]=n}};
  const reveal=(r,c)=>{const sk=[[r,c]];while(sk.length){const[a,d]=sk.pop();if(st[a][d]!==0)continue;st[a][d]=1;if(!mine[a][d])left--;if(!mine[a][d]&&num[a][d]===0)nb(a,d,(x,y)=>{if(st[x][y]===0)sk.push([x,y])})}};
  const act=(r,c,flag)=>{if(g.over||g.s.shown())return;if(st[r][c]===1)return;if(flag){st[r][c]=st[r][c]===2?0:2;SH.tone(500,.04,'square',.04);return}if(st[r][c]===2)return;if(!started){started=true;place(r,c)}
   if(mine[r][c]){g.over=true;SH.tone(120,.5,'sawtooth',.1);for(let a=0;a<R;a++)for(let d=0;d<Cn;d++)if(mine[a][d]&&st[a][d]!==2)st[a][d]=1;setTimeout(()=>g.end(0,'Boom! '+fmt(t),'Mine getroffen!',2),900);return}
   reveal(r,c);SH.tone(600,.03,'square',.03);if(left<=0){g.over=true;SH.jingle();setTimeout(()=>g.end(g.D(800,1500,2500)-Math.floor(t)*g.D(4,6,8),fmt(t)+' Zeit','Alle Minen umgangen!',10+Cn),500)}};
  g.s.el.addEventListener('pointerdown',e=>{if(e.target.closest('.ov')||g.over)return;const p=g.s.pos(e);if(p.y>g.H-62){if(p.x>90&&p.x<270)flagMode=!flagMode;return}const c=Math.floor((p.x-X0)/cs),r=Math.floor((p.y-Y0)/cs);if(r<0||c<0||r>=R||c>=Cn)return;press={r,c,t:performance.now(),f:flagMode,done:false}});
  g.upd=dt=>{if(started&&!g.over&&!g.s.shown())t+=dt;if(press&&!press.done&&performance.now()-press.t>480){press.done=true;act(press.r,press.c,!press.f);if(navigator.vibrate)navigator.vibrate(20)}};
  g.s.el.addEventListener('pointerup',()=>{if(press&&!press.done){press.done=true;act(press.r,press.c,press.f)}press=null});g.s.el.addEventListener('pointercancel',()=>{press=null});
  g.draw=()=>{const c=g.c;c.fillStyle=BG;c.fillRect(0,0,g.W,g.H);let fl=0;for(const r of st)for(const x of r)if(x===2)fl++;g.txt('Minen '+(M-fl)+'  ·  '+fmt(t),180,50,24);
   for(let r=0;r<R;r++)for(let q=0;q<Cn;q++){const x=X0+q*cs,y=Y0+r*cs,s=st[r][q];if(s===1){g.rr(x+1,y+1,cs-2,cs-2,5,mine[r][q]?'#7a1a2a':'#222850');if(mine[r][q]){c.fillStyle='#ff4d6d';c.beginPath();c.arc(x+cs/2,y+cs/2,cs*.26,0,7);c.fill()}else if(num[r][q])g.txt(String(num[r][q]),x+cs/2,y+cs/2+cs*.17,cs*.55,['','#5aa8ff','#2fd27a','#ff9f5a','#b46bff','#ff4d6d','#2fd2d2','#fff','#aaa'][num[r][q]])}
    else{g.rr(x+1,y+1,cs-2,cs-2,5,'#4a5a92');if(s===2)g.txt('🚩',x+cs/2,y+cs/2+cs*.17,cs*.5)}}
   g.rr(90,g.H-56,180,42,21,flagMode?'#ff9f5a':'rgba(255,255,255,.14)');g.txt(flagMode?'🚩 Fahnenmodus an':'⛏ Aufdecken (tippe für 🚩)',180,g.H-29,16,flagMode?'#3a2a00':'#fff')}});
}
