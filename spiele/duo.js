/* Gemeinsame Hilfe für Spiele zu zweit: Einladung, Annehmen, Beenden von beiden Seiten, Verbindungsabbruch, Revanche */
{
const invites={},active={};let bannerEl=null;
function nameOf(g){const x=SH.games.find(q=>q.id===g);return x?x.name:g}
function banner(){const gs=Object.keys(invites);if(!gs.length){bannerEl&&bannerEl.remove();bannerEl=null;return}const g=gs[gs.length-1];if(!bannerEl){bannerEl=document.createElement('div');bannerEl.className='upd';document.body.appendChild(bannerEl)}
  bannerEl.innerHTML='🎮 Einladung: '+nameOf(g)+' <button>Annehmen</button>';bannerEl.querySelector('button').onclick=()=>{location.hash=g}}
function closeFin(){SH.closeFin&&SH.closeFin()}
function whenLink(fn){if(SH.link)fn();else setTimeout(()=>whenLink(fn),300)}
whenLink(()=>{SH.link.on('duo',o=>{const a=active[o.g];if(a){a.recv(o);return}if(o.k==='start'){invites[o.g]={d:o.d};banner()}else if(o.k==='quit'){delete invites[o.g];banner()}});
  SH.link.on('state',st=>{if(st==='lost'||st==='none'){for(const k in invites)delete invites[k];banner()}})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)for(const k in active)active[k].rx=Date.now()});
SH.duo={
 mount(id,s,api,h){const L=SH.link,name=nameOf(id);
  const S={mode:'idle',host:false,dif:SH.getDiff(id),rx:Date.now(),wantRe:false,peerRe:false,dead:false};
  const peer=()=>L.peerRole==='kind'?'Pauls Gerät':L.peerRole==='eltern'?'Das Elterngerät':L.peerRole==='freund'?'Dein Freund':'Der andere';
  const send=(k,d)=>L.send({t:'duo',g:id,k,d});
  S.send=(k,d)=>send('m',Object.assign({k},d||{}));
  function idle(){S.mode='idle';S.wantRe=S.peerRe=false;if(L.state!=='connected'){s.show(name,'Dafür müssen zwei Geräte gekoppelt sein. Das geht über „Mit Freund spielen“ im Ordner „Zu zweit“ oder über das 🔗 oben.',[['Zurück',()=>{location.hash=''}]]);return}
    const inv=invites[id];s.show(name,'Verbunden. Wer das Spiel startet, bestimmt die Stufe. Jeder kann das Spiel jederzeit beenden.',[['Spiel starten',S.start],...(inv?[['Einladung annehmen',()=>S.accept(inv)]]:[])])}
  S.idle=idle;
  S.rnd=()=>{let a=((S.seed||1)+(S.n||0)*7919)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
  S.start=()=>{if(L.state!=='connected')return idle();S.host=true;S.dif=SH.getDiff(id);S.seed=Math.random()*2147483647|0;S.n=0;S.mode='invited';send('start',{dif:S.dif,seed:S.seed});s.show('Warte …',peer()+' muss die Einladung annehmen.',[['Abbrechen',()=>{send('quit');idle()}]])};
  S.accept=inv=>{delete invites[id];banner();S.host=false;S.dif=(inv.d&&inv.d.dif)||S.dif;S.seed=inv.d&&inv.d.seed;S.n=0;S.mode='play';S.rx=Date.now();send('accept');s.hide();h.onStart(false,S.dif,false)};
  function begin(re){S.n=re?(S.n||0)+1:0;S.wantRe=S.peerRe=false;S.mode='play';S.rx=Date.now();s.hide();h.onStart(S.host,S.dif,!!re)}
  S.rematch=()=>{S.wantRe=true;send('rematch');if(S.peerRe)return begin(true);S.mode='rematch';s.show('Revanche',peer()+' muss noch zustimmen …',[['Abbrechen',S.leave]])};
  S.leave=()=>{closeFin();if(S.mode!=='idle')send('quit');h.onLeave&&h.onLeave();idle()};
  S.finished=()=>{S.mode='over'};
  S.recv=o=>{S.rx=Date.now();
    if(o.k==='ping')return;
    if(o.k==='start'){if(S.mode==='idle'){invites[id]={d:o.d};idle()}return}
    if(o.k==='accept'){if(S.mode==='invited')begin();return}
    if(o.k==='quit'){delete invites[id];banner();if(S.mode!=='idle'){const was=S.mode;S.mode='idle';h.onLeave&&h.onLeave();closeFin();s.show(name,peer()+' hat das Spiel beendet.',[['Neu starten',idle],['Zur Spielhalle',()=>{location.hash=''}]])}else idle();return}
    if(o.k==='rematch'){S.peerRe=true;if(S.wantRe)begin(true);else if(typeof toast==='function')toast(peer()+' möchte eine Revanche. Tippe auf „Nochmal“.');return}
    if(o.k==='m'&&S.mode==='play')h.onMsg(o.d)};
  active[id]=S;
  const stt=st=>{if((st==='lost'||st==='none')&&S.mode!=='idle'){S.mode='idle';h.onLeave&&h.onLeave();closeFin();s.show('Verbindung weg','Das Spiel wurde unterbrochen.',[['OK',idle],['Zur Spielhalle',()=>{location.hash=''}]])}};L.on('state',stt);
  const iv=setInterval(()=>{if(S.mode==='play'){send('ping');if(Date.now()-S.rx>7000){S.mode='idle';h.onLeave&&h.onLeave();closeFin();s.show('Verbindung weg',peer()+' antwortet nicht mehr.',[['OK',idle],['Zur Spielhalle',()=>{location.hash=''}]])}}},1000);
  S.bar=box=>{const b=document.createElement('div');b.className='duobar';b.innerHTML='<button class="ghost" type="button">⏹ Spiel beenden</button>';b.firstChild.onclick=()=>S.leave();box.appendChild(b);return b};
  S.stop=()=>{if(S.dead)return;S.dead=true;if(S.mode!=='idle')send('quit');clearInterval(iv);L.off('state',stt);delete active[id]};
  S.touch=()=>{S.rx=Date.now()};S.mount=()=>{const inv=invites[id];if(inv&&L.state==='connected')S.accept(inv);else idle()};
  if(!document.getElementById('duocss')){const st=document.createElement('style');st.id='duocss';st.textContent='.duobar{display:flex;justify-content:center;margin-top:10px}.duobar button{min-height:44px;font-size:15px}body.pfs .duobar{display:none}';document.head.appendChild(st)}
  return S}};
}
