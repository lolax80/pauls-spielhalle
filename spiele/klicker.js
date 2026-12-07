/* Sternen-Klicker: tippen, Punkte sammeln, Upgrades kaufen */
{
const fmt=n=>Math.floor(n).toLocaleString('de-DE');
const UP=[
 {id:'finger',name:'Starker Finger',desc:'+1 Punkt pro Tipp',base:15,gr:1.45,ic:'<path d="M14 36V16a3 3 0 0 1 6 0v8l9 2a5 5 0 0 1 4 5v5z" fill="#ffd23f"/>'},
 {id:'funke',name:'Auto-Funke',desc:'+1 Punkt pro Sekunde',base:50,gr:1.38,ic:'<path d="M23 4 9 23h10l-3 14 15-21H21z" fill="#ffe45c"/>'},
 {id:'power',name:'Doppel-Power',desc:'Alles zählt doppelt',base:600,gr:4.2,max:6,ic:'<text x="20" y="29" text-anchor="middle" font-size="22" font-weight="900" fill="#ff8a3d" font-family="Lilita One,Nunito">x2</text>'},
 {id:'magnet',name:'Sternen-Magnet',desc:'+10 Punkte pro Sekunde',base:420,gr:1.42,ic:'<path d="M8 8h9v14a3 3 0 0 0 6 0V8h9v14a12 12 0 0 1-24 0z" fill="#5aa8ff"/>'},
 {id:'fabrik',name:'Sternenfabrik',desc:'+60 Punkte pro Sekunde',base:3200,gr:1.5,ic:'<path d="M4 34V20l9 6v-6l9 6v-6l9 6V8h5v26z" fill="#c58bff"/>'}];
const STAR='<svg viewBox="0 0 100 100"><path d="M50 4 62 36 96 38 70 59 79 93 50 74 21 93 30 59 4 38 38 36z" fill="#ffd23f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg>';
SH.add({id:'klicker',name:'Sternen-Klicker',color:'#ffb35c',
 desc:'Tippe auf den Stern und sammle Punkte. Kaufe Upgrades, damit jeder Tipp mehr bringt, und lass Helfer für dich arbeiten.',
 help:'Tippe oder klicke auf den großen Stern. Von deinen Punkten kaufst du Upgrades: mehr Punkte pro Tipp, Helfer, die von allein sammeln, und Doppel-Power. Ab und zu erscheint ein goldener Bonusstern, tipp schnell drauf! Dein Stand wird automatisch gespeichert. Mit „Abgeben“ trägst du deine Runde in die Bestenliste ein und fängst neu an.',
 boards:[{id:'klicker',name:'Sternen-Klicker'}],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#2a1d55"/><circle cx="160" cy="92" r="64" fill="#ffb35c" opacity=".18"/><g transform="translate(100 32) scale(1.2)"><path d="M50 4 62 36 96 38 70 59 79 93 50 74 21 93 30 59 4 38 38 36z" fill="#ffd23f" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g><text x="240" y="50" font-family="Lilita One,Nunito" font-size="26" fill="#3fe0c5">+2</text><text x="58" y="70" font-family="Lilita One,Nunito" font-size="20" fill="#ff9ad5">+1</text><text x="250" y="140" font-family="Lilita One,Nunito" font-size="20" fill="#ffe45c">+5</text></svg>',
 mount(box,api){
  if(!document.getElementById('kcss')){const st=document.createElement('style');st.id='kcss';st.textContent=`
.km{width:100%;max-width:980px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.ktop{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.ktop .sp{flex:1}
.kmain{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
.karea{position:relative;background:radial-gradient(circle at 50% 45%,rgba(255,179,92,.18),transparent 65%),var(--panel);border-radius:22px;box-shadow:inset 0 0 0 1px var(--line);display:grid;place-items:center;padding:18px;min-height:320px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.kscore{text-align:center;font:400 clamp(34px,7vw,56px) "Lilita One",Nunito;line-height:1}.kscore small{display:block;font:700 15px Nunito;color:var(--soft);margin-top:6px}
.kstar{width:min(58%,230px);aspect-ratio:1;background:none;padding:0;border-radius:50%;margin:10px 0;transition:transform .08s;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 0 24px rgba(255,210,63,.5))}
.kstar:active,.kstar.p{transform:scale(.92)}.kstar svg{width:100%;height:100%}
.kfloat{position:absolute;pointer-events:none;font:400 26px "Lilita One",Nunito;color:#ffe45c;text-shadow:0 2px 0 rgba(0,0,0,.4);animation:kfl .8s ease-out forwards}
@keyframes kfl{to{transform:translateY(-70px);opacity:0}}
.kgold{position:absolute;width:74px;aspect-ratio:1;background:none;padding:0;animation:kg 1.2s ease-in-out infinite alternate;filter:drop-shadow(0 0 14px #ffd23f);z-index:3}
.kgold svg{width:100%;height:100%}@keyframes kg{to{transform:scale(1.18) rotate(8deg)}}
.kups{display:flex;flex-direction:column;gap:10px}
.kup{display:grid;grid-template-columns:48px 1fr auto;gap:12px;align-items:center;text-align:left;background:var(--panel);border-radius:16px;padding:10px 14px;box-shadow:inset 0 0 0 1px var(--line);min-height:64px}
.kup svg{width:42px;height:42px}.kup b{display:block;font:400 19px "Lilita One",Nunito}.kup small{color:var(--soft);font-size:14px}
.kup .pr{font:400 20px "Lilita One",Nunito;color:var(--mint);white-space:nowrap}.kup .lv{font-size:13px;color:var(--soft);display:block;text-align:right}
.kup:disabled{opacity:.45}.kup:not(:disabled){box-shadow:inset 0 0 0 2px var(--mint)}
@media(max-width:700px){.kmain{grid-template-columns:1fr}.karea{min-height:280px}}`;document.head.appendChild(st)}
  box.insertAdjacentHTML('beforeend',`<div class="km"><div class="ktop"><span id="kd"></span><span class="sp"></span><button class="ghost" id="kg">Abgeben</button></div><div class="kmain"><div class="karea" id="ka"><div class="kscore"><span id="ks">0</span><small id="kr"></small></div><button class="kstar" id="kb" aria-label="Stern antippen">${STAR}</button></div><div class="kups" id="ku"></div></div></div>`);
  const q=id=>box.querySelector('#'+id),area=q('ka'),btn=q('kb');
  let dif=SH.getDiff('klicker'),S,gone=false,gold=null,tick=0,save=0,lastSave=0;
  const fac=()=>({l:.6,m:1,s:1.6}[dif]);
  const key=()=>'klicker.'+dif;
  function fresh(){return{pts:0,total:0,lv:UP.map(()=>0)}}
  function load(){const s=SH.store.get(key(),null);S=s&&Array.isArray(s.lv)&&s.lv.length===UP.length?s:fresh()}
  const mult=()=>Math.pow(2,S.lv[2]);
  const perClick=()=>(1+S.lv[0])*mult();
  const perSec=()=>(S.lv[1]+S.lv[3]*10+S.lv[4]*60)*mult();
  const cost=i=>Math.ceil(UP[i].base*Math.pow(UP[i].gr,S.lv[i])*fac());
  function build(){q('ku').innerHTML=UP.map((u,i)=>`<button class="kup" data-i="${i}"><svg viewBox="0 0 40 40">${u.ic}</svg><span><b>${u.name}</b><small>${u.desc}</small></span><span><span class="pr"></span><span class="lv"></span></span></button>`).join('')}
  function draw(){q('ks').textContent=fmt(S.pts);q('kr').textContent=perSec()?fmt(perSec())+' Punkte pro Sekunde · '+fmt(perClick())+' pro Tipp':fmt(perClick())+' Punkt'+(perClick()===1?'':'e')+' pro Tipp';
    q('ku').querySelectorAll('.kup').forEach((b,i)=>{const mx=UP[i].max&&S.lv[i]>=UP[i].max,c=cost(i);b.disabled=mx||S.pts<c;b.querySelector('.pr').textContent=mx?'Max':fmt(c);b.querySelector('.lv').textContent='Stufe '+S.lv[i]})}
  function floatTxt(x,y,t){const f=document.createElement('span');f.className='kfloat';f.textContent=t;f.style.left=x+'px';f.style.top=y+'px';area.appendChild(f);setTimeout(()=>f.remove(),800)}
  function add(n){S.pts+=n;S.total+=n}
  function hit(e){if(gone)return;const r=area.getBoundingClientRect();let x=r.width/2,y=r.height/2;if(e&&e.clientX!=null&&(e.clientX||e.clientY)){x=e.clientX-r.left;y=e.clientY-r.top}
    const n=perClick();add(n);floatTxt(x-10+Math.random()*20,y-30,'+'+fmt(n));SH.tone(520+Math.random()*260,.05,'triangle',.05,900);btn.classList.add('p');setTimeout(()=>btn.classList.remove('p'),70);draw()}
  btn.addEventListener('pointerdown',e=>{e.preventDefault();hit(e)});
  btn.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)hit()}});
  q('ku').addEventListener('click',e=>{const b=e.target.closest('.kup');if(!b||b.disabled)return;const i=+b.dataset.i,c=cost(i);if(S.pts<c)return;S.pts-=c;S.lv[i]++;SH.tone(660,.1,'triangle',.1,1100);SH.tone(990,.1,'triangle',.1,1500);draw();persist()});
  function persist(){SH.store.set(key(),S)}
  function spawnGold(){if(gold)return;const r=area.getBoundingClientRect();const g=document.createElement('button');g.className='kgold';g.innerHTML=STAR;g.setAttribute('aria-label','Goldener Bonusstern');g.style.left=(10+Math.random()*(Math.max(10,r.width-100)))+'px';g.style.top=(10+Math.random()*(Math.max(10,r.height-100)))+'px';
    g.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const n=Math.max(50,perSec()*40+perClick()*25);add(n);floatTxt(parseFloat(g.style.left),parseFloat(g.style.top),'BONUS +'+fmt(n));SH.jingle();g.remove();gold=null;draw();persist()});
    area.appendChild(g);gold=g;setTimeout(()=>{if(gold===g){g.remove();gold=null}},8000)}
  function start(){load();q('ku').innerHTML='';build();draw()}
  tick=setInterval(()=>{if(gone)return;const p=perSec();if(p){add(p);draw()}if(!gold&&Math.random()<1/22)spawnGold();if(++lastSave>=3){lastSave=0;persist()}},1000);
  SH.diffBar(q('kd'),'klicker',d=>{persist();dif=d;start()});
  q('kg').onclick=()=>{SH.click();if(S.total<20){SH.tone(240,.1,'sine',.08);q('kr').textContent='Sammle erst ein paar Punkte, dann kannst du abgeben.';return}
    const t=Math.floor(S.total);persist();
    api.finish({board:SH.bid('klicker',dif),boardName:'Sternen-Klicker · '+SH.dname(dif),score:t,label:fmt(t)+' Punkte gesammelt',headline:t>=20000?'Sternen-Meister!':'Gut gesammelt!',funken:Math.min(40,Math.floor(Math.sqrt(t)/3))},()=>{S=fresh();persist();start()})};
  start();
  return{stop(){gone=true;clearInterval(tick);persist()},pause(){persist()},sound(){}};
 }});
}
