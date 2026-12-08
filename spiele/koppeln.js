/* Geräte koppeln: Spielstände zwischen zwei Geräten abgleichen, direkt (WebRTC), ohne Server. Verbindungsdaten per QR-Code oder Text. */
{
/*SYNC*/
const SKIP=/^(lock|theme|ton|catf|recent|skin|lvl)$/;
const LOWER=/^(pk|rr)\./;
function isLb(k,v){return /^lb\./.test(k)&&Array.isArray(v)}
function mergeVal(k,a,b){ /* a = lokal, b = fremd; gibt zusammengeführten Wert zurück */
  if(a===undefined)return b;if(b===undefined)return a;
  if(k==='funken')return Math.max(+a||0,+b||0);
  if(isLb(k,a)){const seen=new Set(),out=[];for(const e of[...a,...b]){const id=[e.n,e.s,e.l,e.d].join('|');if(!seen.has(id)){seen.add(id);out.push(e)}}out.sort((x,y)=>y.s-x.s||x.d-y.d);return out.slice(0,10)}
  if(Array.isArray(a)&&Array.isArray(b)&&[...a,...b].every(x=>typeof x==='string'))return[...new Set([...a,...b])];
  if(typeof a==='number'&&typeof b==='number')return LOWER.test(k)?Math.min(a,b):Math.max(a,b);
  if(k==='stats'&&a&&b&&typeof a==='object'){const o={};for(const id of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[id]||{},y=b[id]||{};o[id]={p:Math.max(x.p||0,y.p||0),ms:Math.max(x.ms||0,y.ms||0),t:x.t||y.t||0}}return o}
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o={};for(const id of new Set([...Object.keys(a),...Object.keys(b)]))o[id]=mergeVal(LOWER.test(k)?k:k+'.x',a[id],b[id]);return o}
  if(k==='name')return a||b;
  return a;}
function merge(local,remote){const out={...local};let changed=0;
  for(const k of Object.keys(remote)){if(SKIP.test(k))continue;const m=mergeVal(k,local[k],remote[k]);if(JSON.stringify(m)!==JSON.stringify(local[k])){out[k]=m;changed++}}
  return{out,changed}}
/*ENDSYNC*/
/*SIG*/
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pack(o){const raw=new TextEncoder().encode(JSON.stringify(o));
  if(typeof CompressionStream!=='undefined'){const cs=new CompressionStream('deflate-raw'),w=cs.writable.getWriter();w.write(raw);w.close();const z=new Uint8Array(await new Response(cs.readable).arrayBuffer());return'Z'+b64(z)}
  return'R'+b64(raw)}
async function unpack(s){s=(s||'').trim().replace(/\s+/g,'');const t=s[0],body=s.slice(1);let raw;
  if(t==='Z'){const ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(unb64(body));w.close();raw=new Uint8Array(await new Response(ds.readable).arrayBuffer())}
  else if(t==='R')raw=unb64(body);else throw new Error('Das ist kein gültiger Code.');
  return JSON.parse(new TextDecoder().decode(raw))}
/*ENDSIG*/

/* ---- Globale Verbindung: bleibt bestehen, auch wenn man die Seite wechselt ---- */
const LINK=SH.link={state:'none',role:null,peerRole:null,pc:null,dc:null,h:{},lastSync:0,peerLock:null,syncN:null,peerChat:true,
  on(t,fn){(this.h[t]=this.h[t]||[]).push(fn)},off(t,fn){this.h[t]=(this.h[t]||[]).filter(f=>f!==fn)},
  fire(t,a){for(const f of(this.h[t]||[]).slice())try{f(a)}catch(e){}},
  send(o){try{if(this.dc&&this.dc.readyState==='open'){this.dc.send('J'+JSON.stringify(o));return true}}catch(e){}return false},
  set(st){if(this.state===st)return;this.state=st;paintLink();this.fire('state',st)},
  close(){try{this.dc&&(this.dc.onclose=null,this.dc.close())}catch(e){}try{this.pc&&this.pc.close()}catch(e){}this.pc=this.dc=null;this.peerRole=null;this.peerLock=null;this.set('none')},
  snapshot(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('spielhalle.')){try{o[k.slice(11)]=JSON.parse(localStorage.getItem(k))}catch(e){}}}return o},
  sendSync(){const data=JSON.stringify(this.snapshot()),N=12000;if(!this.dc||this.dc.readyState!=='open')return;this.dc.send('S'+Math.ceil(data.length/N));for(let i=0;i<data.length;i+=N)this.dc.send('D'+data.slice(i,i+N));this.dc.send('E');this.sentSync=true},
  attach(pc,ch){this.pc=pc;this.dc=ch;this.set('connecting');this.sentSync=false;let buf='';
    this.role=this.pairMode==='freund'?'freund':SH.store.get('kp.role','eltern');
    pc.addEventListener('connectionstatechange',()=>{if(this.pc!==pc)return;if(pc.connectionState==='failed'||pc.connectionState==='disconnected'||pc.connectionState==='closed')this.set('lost')});
    const open=()=>{this.set('connected');this.send({t:'hello',role:this.role});if(this.role!=='freund'){this.sendSync();lockPush(true)}};
    ch.onopen=open;if(ch.readyState==='open')open();
    ch.onclose=()=>{if(this.dc===ch)this.set('lost')};
    ch.onmessage=e=>{const m=String(e.data),t=m[0];if(t==='S')buf='';else if(t==='D')buf+=m.slice(1);
      else if(t==='E'){if(this.role==='freund'||this.peerRole==='freund'||!this.peerRole){buf='';return}try{const n=applySnap(JSON.parse(buf));this.lastSync=Date.now();this.syncN=n;this.fire('sync',n)}catch(x){this.fire('syncfail')}}
      else if(t==='J'){let o;try{o=JSON.parse(m.slice(1))}catch(x){return}if(o.t==='hello'){this.peerRole=o.role;paintLink();this.fire('hello',o)}
        else if(o.t==='lock'&&this.role==='kind'&&this.peerRole==='eltern'){if(o.k==='unlock')SH.lockClear&&SH.lockClear();else SH.lockSet&&SH.lockSet(o.k);setTimeout(()=>lockPush(true),200)}
        else if(o.t==='state'){this.peerLock=o;if(o.chat!==undefined)this.peerChat=o.chat;paintChat();this.fire('peerlock',o)}
        else if(o.t==='chatcfg'){if(this.role==='kind'&&this.peerRole==='eltern'){SH.store.set('kp.chat',!!o.on);lockPush(true);paintChat()}}
        else if(o.t==='chat'){chatRecv(o)}
        else this.fire(o.t,o)}}}};
function applySnap(r){const local=LINK.snapshot(),{out,changed}=merge(local,r);for(const k of Object.keys(out))if(JSON.stringify(out[k])!==JSON.stringify(local[k]))SH.store.set(k,out[k]);return changed}
let lastLk='';function lockPush(force){const l=SH.store.get('lock',null),ch=SH.store.get('kp.chat',true),key=JSON.stringify(l&&{u:l.until}||0)+ch;if(!force&&key===lastLk)return;lastLk=key;LINK.send({t:'state',locked:!!l,until:l?l.until:0,chat:ch})}
setInterval(()=>{if(LINK.state==='connected'&&LINK.role==='kind')lockPush(false)},2000);
/* Statussymbol in der Kopfleiste */
const LK={none:['🔗','Nicht gekoppelt',0.45],connecting:['⏳','Verbindet …',1],connected:['🔗','Verbunden',1],lost:['⚠️','Verbindung weg',1]};
let lkBtn=null,lkPop=null;
function paintLink(){if(!lkBtn)return;const k=LK[LINK.state];lkBtn.innerHTML=k[0]+'<span class="lw">'+(LINK.state==='connected'?(LINK.role==='freund'?'Freund':'Eltern'):({none:'aus',connecting:'…',lost:'weg'})[LINK.state])+'</span>';lkBtn.style.opacity=k[2];lkBtn.classList.toggle('lkon',LINK.state==='connected');lkBtn.classList.toggle('lkwarn',LINK.state==='lost');lkBtn.title='Kopplung: '+k[1];lkBtn.setAttribute('aria-label','Kopplung: '+k[1]);if(lkPop&&!lkPop.hidden)fillPop()}
function roleName(r){return r==='eltern'?'Elterngerät':r==='kind'?'Pauls Gerät':r==='freund'?'Freund':'unbekannt'}
function fillPop(){const k=LK[LINK.state],t=LINK.lastSync?new Date(LINK.lastSync).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'noch nicht';
  lkPop.innerHTML=`<b>Kopplung: ${k[1]}</b>`+(LINK.state!=='none'?`<span>Art: ${LINK.role==='freund'?'Freund-Verbindung (nur Spiele)':'Eltern-Kopplung'}<br>Dieses Gerät: ${roleName(LINK.role)}<br>Gegenüber: ${roleName(LINK.peerRole)}${LINK.role==='freund'?'':'<br>Zuletzt abgeglichen: '+t}</span>`:'<span>Koppeln geht immer: mit einem Freund für Spiele und Chat (ohne PIN), oder als Eltern-Kopplung mit PIN für Datenabgleich und Fernsperre.</span>')+'<div class="lkb">'+(LINK.state==='connected'&&LINK.role!=='freund'?'<button class="ghost" data-a="sync">Jetzt abgleichen</button>':'')+(LINK.state!=='none'?'<button class="ghost" data-a="off">Trennen</button>':'')+'<a class="btn ghost" href="#freunde" data-a="go">'+(LINK.state==='none'?'Mit Freund koppeln':'Neu mit Freund koppeln')+'</a><a class="btn ghost" href="#koppeln" data-a="go">Eltern-Kopplung (PIN)</a></div>'}
function initLink(){const snd=document.getElementById('snd');if(!snd||lkBtn)return;lkBtn=document.createElement('button');lkBtn.className='snd';lkBtn.id='lnk';lkBtn.type='button';snd.insertAdjacentElement('afterend',lkBtn);
  if(!document.getElementById('lkcss')){const st=document.createElement('style');st.id='lkcss';st.textContent='#lnk{position:relative;width:auto!important;padding:0 12px!important;gap:6px;font-size:18px}#lnk .lw{font:800 12px Nunito;color:var(--soft)}#lnk.lkon .lw{color:#2fbf71}#lnk.lkon::after{content:"";position:absolute;right:6px;top:6px;width:10px;height:10px;border-radius:50%;background:#2fd37a;box-shadow:0 0 0 2px var(--bg)}#lnk.lkwarn{background:rgba(255,160,40,.3)}.lkpop{position:fixed;z-index:60;top:calc(64px + env(safe-area-inset-top));right:12px;max-width:min(320px,calc(100vw - 24px));background:var(--panel);color:var(--ink);border-radius:18px;padding:14px 16px;box-shadow:var(--sh),inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:8px}.lkpop span{color:var(--soft);font-size:14px;line-height:1.4}.lkpop .lkb{display:flex;gap:8px;flex-wrap:wrap}.lkpop button,.lkpop a{min-height:40px;padding:0 14px;font-size:14px}';document.head.appendChild(st)}
  lkPop=document.createElement('div');lkPop.className='lkpop';lkPop.hidden=true;document.body.appendChild(lkPop);
  lkBtn.onclick=()=>{lkPop.hidden=!lkPop.hidden;if(!lkPop.hidden)fillPop()};
  lkPop.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a==='sync'){LINK.sendSync();lkPop.hidden=true}else if(a==='off'){LINK.close();lkPop.hidden=true}else lkPop.hidden=true});
  document.addEventListener('click',e=>{if(!lkPop.hidden&&!lkPop.contains(e.target)&&e.target!==lkBtn)lkPop.hidden=true});paintLink()}
/* ---- Chat zwischen den gekoppelten Geräten (nur Text und Emojis, nur lokal gespeichert) ---- */
const chatOK=()=>LINK.state==='connected'&&(LINK.role==='eltern'&&LINK.peerRole!=='freund'?LINK.peerChat!==false:SH.store.get('kp.chat',true));
const chatLog=()=>{const a=SH.store.get('chat.log',[]);return Array.isArray(a)?a:[]};
const cleanTxt=t=>String(t||'').replace(/https?:\/\/\S+|www\.\S+/gi,'[Link entfernt]').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,200);
let chBtn=null,chPanel=null,unread=0;
function chatAdd(me,txt){const a=chatLog();a.push({me:me?1:0,t:txt,d:Date.now()});SH.store.set('chat.log',a.slice(-100));if(chPanel&&!chPanel.hidden)chatPaint()}
function chatRecv(o){if(!chatOK())return;const t=cleanTxt(o.m);if(!t)return;chatAdd(false,t);SH.tone&&SH.tone(880,.08,'triangle',.06,1200);if(!chPanel||chPanel.hidden){unread++;paintChat()}}
function chatSend(txt){const t=cleanTxt(txt);if(!t||!chatOK())return false;if(LINK.send({t:'chat',m:t})){chatAdd(true,t);return true}return false}
function chatPaint(){const l=chPanel.querySelector('.cl');l.innerHTML='';const log=chatLog();if(!log.length){l.innerHTML='<p class="ce">Noch keine Nachrichten. Sag Hallo! 👋</p>'}for(const m of log){const d=document.createElement('div');d.className='cm '+(m.me?'me':'ot');d.textContent=m.t;const tm=document.createElement('small');tm.textContent=new Date(m.d).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});d.appendChild(tm);l.appendChild(d)}l.scrollTop=l.scrollHeight}
function paintChat(){if(!chBtn)return;const on=chatOK();chBtn.hidden=!(LINK.state==='connected'&&on);chBtn.dataset.n=unread?String(unread):'';chBtn.classList.toggle('un',!!unread);if(!on&&chPanel&&!chPanel.hidden)chPanel.hidden=true}
function initChat(){const lnk=document.getElementById('lnk');if(!lnk||chBtn)return;chBtn=document.createElement('button');chBtn.className='snd';chBtn.type='button';chBtn.id='chb';chBtn.hidden=true;chBtn.textContent='💬';chBtn.setAttribute('aria-label','Chat');lnk.insertAdjacentElement('afterend',chBtn);
  const st=document.createElement('style');st.textContent='#chb{position:relative}#chb.un::after{content:attr(data-n);position:absolute;right:2px;top:2px;min-width:18px;height:18px;border-radius:9px;background:#ff4d6d;color:#fff;font:900 11px/18px Nunito;text-align:center}.chp{position:fixed;z-index:70;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(440px,calc(100vw - 16px));height:min(70vh,520px);background:var(--panel);color:var(--ink);border-radius:22px;box-shadow:var(--sh),inset 0 0 0 1px var(--line);display:flex;flex-direction:column;padding:12px;gap:8px}.chp[hidden]{display:none}.chp .ch{display:flex;align-items:center;gap:8px}.chp .ch b{flex:1;font:400 20px "Lilita One",Nunito}.chp .cl{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px}.cm{max-width:82%;padding:8px 12px;border-radius:16px;word-break:break-word;font-size:16px}.cm small{display:block;font-size:10px;opacity:.6;margin-top:2px}.cm.me{align-self:flex-end;background:#ff7a2f;color:#fff}.cm.ot{align-self:flex-start;background:rgba(127,127,127,.2)}.ce{text-align:center;color:var(--soft)}.chp .em{display:flex;gap:6px;flex-wrap:wrap}.chp .em button{min-height:40px;min-width:40px;padding:0;font-size:22px;background:rgba(127,127,127,.15)}.chp form{display:flex;gap:8px}.chp input{flex:1;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:rgba(127,127,127,.1);color:var(--ink)}.chp .x{min-height:36px;min-width:36px;padding:0 10px;font-size:13px}';document.head.appendChild(st);
  chPanel=document.createElement('div');chPanel.className='chp';chPanel.hidden=true;chPanel.innerHTML='<div class="ch"><b>💬 Chat</b><button class="ghost x" data-a="del">Verlauf löschen</button><button class="ghost x" data-a="x" aria-label="Schließen">✕</button></div><div class="cl"></div><div class="em">'+['👍','😀','😂','❤️','🎮','🏆','⏰','👋'].map(e=>`<button type="button" data-e="${e}">${e}</button>`).join('')+'</div><form><input maxlength="200" placeholder="Nachricht …" enterkeyhint="send" autocomplete="off"><button class="play" style="min-height:44px;font-size:16px;padding:0 16px" type="submit">Senden</button></form><small style="color:var(--soft)">Nur zwischen diesen zwei Geräten, nur solange die Verbindung steht. Der Verlauf liegt nur auf diesem Gerät.</small>';document.body.appendChild(chPanel);
  chBtn.onclick=()=>{chPanel.hidden=!chPanel.hidden;if(!chPanel.hidden){unread=0;paintChat();chatPaint();chPanel.querySelector('input').focus({preventScroll:true})}};
  chPanel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.e){chatSend(b.dataset.e);return}if(b.dataset.a==='x')chPanel.hidden=true;if(b.dataset.a==='del'){SH.store.set('chat.log',[]);chatPaint()}});
  chPanel.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const i=chPanel.querySelector('input');if(chatSend(i.value))i.value=''});
  LINK.on('state',paintChat)}
function initAll(){initLink();initChat();paintChat()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initAll);else initAll();

SH.add({id:'koppeln',name:'Geräte koppeln',color:'#5aa8ff',parent:true,tag:'Eltern',
 desc:'Zwei Geräte verbinden und Bestenlisten, Funken, Skins und Bewertungen abgleichen. Direkt zwischen den Geräten, ohne Server.',
 help:'Beide Geräte müssen gleichzeitig online sein und diese Seite offen haben. Gerät 1 zeigt einen QR-Code, Gerät 2 scannt ihn und zeigt einen Antwort-Code, Gerät 1 scannt ihn. Wenn das Scannen nicht klappt, kannst du den Text-Code kopieren und per Nachricht schicken. Beim Abgleich geht nichts verloren: Bestenlisten werden zusammengelegt, bei Bestwerten gilt der bessere, bei Funken der höhere Stand, Skins werden vereinigt.',
 boards:[],meta:'Daten abgleichen',go:'Öffnen',
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#102a44"/><rect x="40" y="50" width="86" height="110" rx="12" fill="#5aa8ff"/><rect x="48" y="62" width="70" height="80" rx="6" fill="#102a44"/><rect x="190" y="70" width="100" height="70" rx="10" fill="#7be36a"/><rect x="198" y="78" width="84" height="54" rx="5" fill="#102a44"/><path d="M130 100h56" stroke="#ffd23f" stroke-width="6" stroke-dasharray="8 8"/><g fill="#5aa8ff"><rect x="58" y="76" width="10" height="10"/><rect x="74" y="76" width="10" height="10"/><rect x="58" y="92" width="10" height="10"/><rect x="90" y="108" width="10" height="10"/></g></svg>',
 mount(box,api,mode){
  const FM=mode==='freund';
  const libs=['lib/qrcode.js?v=29','lib/jsQR.js?v=29'];
  const load=src=>new Promise((res,rej)=>{if(document.querySelector('script[data-lib="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.dataset.lib=src;s.onload=res;s.onerror=()=>rej(new Error('Bibliothek fehlt'));document.head.appendChild(s)});
  if(!document.getElementById('kpcss')){const st=document.createElement('style');st.id='kpcss';st.textContent='.kp{max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:14px}.kp .box{background:var(--panel);border-radius:var(--r);padding:18px;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:12px}.kp h3{font-size:24px}.kp p{margin:0;color:var(--soft)}.kp .row{display:flex;gap:10px;flex-wrap:wrap}.kp textarea{width:100%;min-height:90px;border-radius:12px;border:1px solid var(--line);background:rgba(127,127,127,.12);color:var(--ink);font:12px/1.3 ui-monospace,monospace;padding:10px;word-break:break-all}.kp canvas.qr{width:min(100%,340px);aspect-ratio:1;image-rendering:pixelated;align-self:center;border-radius:12px;background:#fff}.kp video{width:100%;max-height:340px;border-radius:14px;background:#000;object-fit:cover}.kp .st{font-weight:800;color:var(--ink)}.kp .ok{color:#2fbf71}.kp .err{color:#ff5f7e}.kp .rolebtn.on{background:var(--ink);color:var(--bg)}';document.head.appendChild(st)}
  const root=document.createElement('div');root.className='kp';box.appendChild(root);
  let stream=null,scanRaf=0,gone=false,view='home';
  const $=h=>{const d=document.createElement('div');d.className='box';d.innerHTML=h;return d};
  const clear=()=>{stopScan();root.innerHTML=''};
  function stopScan(){cancelAnimationFrame(scanRaf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
  const ICE=()=>({iceServers:SH.store.get('kp.stun',true)?[{urls:'stun:stun.l.google.com:19302'}]:[]});
  function gather(p){return new Promise(res=>{if(p.iceGatheringState==='complete')return res();const to=setTimeout(res,4500);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(to);res()}})})}
  function drawQR(text){const cv=document.createElement('canvas');cv.className='qr';let q=null;try{q=qrcode(0,'L');q.addData(text,'Byte');q.make()}catch(e){q=null}
    if(!q)return null;const n=q.getModuleCount(),m=4,px=Math.max(4,Math.floor(680/(n+2*m)));cv.width=cv.height=(n+2*m)*px;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))c.fillRect((x+m)*px,(y+m)*px,px,px);return cv}
  function copy(t,btn){const done=ok=>{btn.textContent=ok?'Kopiert ✓':'Text markieren und kopieren';setTimeout(()=>btn.textContent='Text kopieren',2000)};(navigator.clipboard?navigator.clipboard.writeText(t).then(()=>done(true),()=>done(false)):Promise.resolve(done(false)))}
  async function scan(onCode,holder,label){
    try{await load(libs[1])}catch(e){return label('Der Scanner konnte nicht geladen werden. Nutze den Text-Code.')}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return label('Dieser Browser erlaubt keine Kamera hier. Nutze den Text-Code.');
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}catch(e){return label('Kamera nicht erlaubt. Erlaube sie oder nutze den Text-Code.')}
    const v=document.createElement('video');v.setAttribute('playsinline','');v.muted=true;v.srcObject=stream;holder.appendChild(v);await v.play().catch(()=>{});
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});label('Halte die Kamera auf den QR-Code …');
    const tick=()=>{if(gone||!stream)return;if(v.readyState>=2&&v.videoWidth){const sc=Math.min(1,640/v.videoWidth);cv.width=v.videoWidth*sc;cv.height=v.videoHeight*sc;cx.drawImage(v,0,0,cv.width,cv.height);const im=cx.getImageData(0,0,cv.width,cv.height),r=jsQR(im.data,im.width,im.height,{inversionAttempts:'dontInvert'});if(r&&r.data){stopScan();v.remove();onCode(r.data);return}}scanRaf=requestAnimationFrame(tick)};tick()}
  function ui(){const st=document.createElement('div');st.className='st';st.dataset.main='1';return{el:st,status:t=>{st.className='st';st.textContent=t},fail:t=>{st.className='st err';st.textContent=t;addBack()}}}
  function addBack(){if(root.querySelector('.back'))return;const b=document.createElement('button');b.className='ghost back';b.textContent='Zurück';b.onclick=()=>{LINK.close();home()};root.appendChild(b)}
  function codeBox(title,desc,code){const d=$(`<h3>${title}</h3><p>${desc}</p>`);const cv=code.length<2000&&window.qrcode?drawQR(code):null;if(cv)d.appendChild(cv);else{const p=document.createElement('p');p.textContent='Der QR-Code ist zu groß. Nutze den Text-Code.';d.appendChild(p)}
    const ta=document.createElement('textarea');ta.readOnly=true;ta.value=code;d.appendChild(ta);const r=document.createElement('div');r.className='row';const cp=document.createElement('button');cp.className='ghost';cp.textContent='Text kopieren';cp.onclick=()=>{ta.select();copy(code,cp)};r.appendChild(cp);d.appendChild(r);return d}
  function inputBox(title,desc,onCode){const d=$(`<h3>${title}</h3><p>${desc}</p>`);const holder=document.createElement('div');const lab=document.createElement('div');lab.className='st';const ta=document.createElement('textarea');ta.placeholder='Code hier einfügen …';const r=document.createElement('div');r.className='row';
    const sc=document.createElement('button');sc.className='play';sc.textContent='📷 QR-Code scannen';const ok=document.createElement('button');ok.className='ghost';ok.textContent='Text-Code verwenden';r.append(sc,ok);d.append(holder,lab,r,ta);
    sc.onclick=()=>{holder.innerHTML='';scan(onCode,holder,t=>lab.textContent=t)};ok.onclick=()=>{if(ta.value.trim())onCode(ta.value)};return d}
  const cancel=label=>{const b=document.createElement('button');b.className='ghost';b.textContent=label||'Abbrechen';b.onclick=()=>{LINK.close();home()};return b};
  const RN=r=>r==='eltern'?'Elterngerät':r==='kind'?'Pauls Gerät':'unbekannt';
  /* Startbild */
  function home(){clear();view='home';
    if(LINK.state==='connected'||LINK.state==='lost'){const other=(LINK.role==='freund')!==FM;const t=LINK.lastSync?new Date(LINK.lastSync).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'noch nicht';
      const ok=LINK.state==='connected';const d=$(`<h3>${ok?'🔗 Verbunden':'⚠️ Verbindung weg'}</h3><p>${LINK.role==='freund'?'Freund-Verbindung: nur für Spiele wie das Duell. Es werden keine Daten abgeglichen und es gibt keinen Chat und keine Sperre.':`Dieses Gerät: <b>${RN(LINK.role)}</b><br>Gegenüber: <b>${RN(LINK.peerRole)}</b><br>Zuletzt abgeglichen: ${t}${LINK.syncN!=null?` (${LINK.syncN} Einträge zusammengeführt)`:''}`}</p>${other?'<p>Hier besteht gerade eine andere Art von Verbindung. Trenne sie, wenn du neu koppeln willst.</p>':''}<div class="row"><button class="play" id="sy" ${ok&&LINK.role!=='freund'?'':'hidden'}>Jetzt abgleichen</button><button class="ghost" id="off">Trennen</button></div>`);root.appendChild(d);
      d.querySelector('#sy').onclick=()=>{LINK.sendSync();d.querySelector('p').insertAdjacentHTML('beforeend','<br>Abgleich gesendet …')};d.querySelector('#off').onclick=()=>{LINK.close();home()};
      if(LINK.role==='eltern'&&LINK.peerRole==='kind')root.appendChild(remoteBox());else if(LINK.role!=='freund'&&LINK.peerRole&&LINK.role===LINK.peerRole)root.appendChild($('<p>Beide Geräte sind als gleiche Art gewählt. Für die Fernsperre muss eines „Elterngerät“ und das andere „Pauls Gerät“ sein. Trenne und koppele neu.</p>'));
      return}
    if(LINK.state==='connecting'){const d=$('<h3>Verbindet …</h3><p>Bitte einen Moment warten.</p>');d.appendChild(cancel('Abbrechen'));root.appendChild(d);return}
    const r0=SH.store.get('kp.role','eltern');
    const d=FM?$(`<h3>Mit Freund spielen</h3><p>Verbinde dein Gerät direkt mit dem Gerät eines Freundes, zum Beispiel für das Funken-Duell. Das geht ohne PIN. Es werden dabei <b>keine</b> Spielstände ausgetauscht, und der Freund kann dein Gerät nicht sperren. Beide Geräte müssen gleichzeitig online sein und diese Seite offen haben. Die Verbindung gilt nur, solange die Seite offen bleibt.</p><div class="row"><button class="play" id="a">Dieses Gerät startet</button><button class="ghost" id="b">Dieses Gerät antwortet</button></div><p><label><input type="checkbox" id="stun"> Hilfsserver benutzen (hilft in manchen Netzen, schickt dabei nur die Netzwerkadresse an Google, keine Spieldaten)</label></p><p>Grenzen: Es klappt nicht in jedem Netz, zum Beispiel nicht in manchen Gast-WLANs und im Mobilfunk.</p>`):$(`<h3>Geräte koppeln</h3><p>Damit gleichst du die Spielstände von zwei Geräten ab. Außerdem kann das Elterngerät die Spielhalle auf Pauls Gerät sperren und es gibt Duelle zu zweit. Es läuft direkt zwischen den Geräten, nichts wird auf einem Server gespeichert. Beide Geräte müssen gleichzeitig online sein und diese Seite offen haben.</p><p><b>Dieses Gerät ist:</b></p><div class="row"><button class="ghost rolebtn ${r0==='eltern'?'on':''}" data-r="eltern">Elterngerät</button><button class="ghost rolebtn ${r0==='kind'?'on':''}" data-r="kind">Pauls Gerät</button></div><div class="row"><button class="play" id="a">Dieses Gerät startet</button><button class="ghost" id="b">Dieses Gerät antwortet</button></div><p><label><input type="checkbox" id="stun"> Hilfsserver benutzen (hilft in manchen Netzen, schickt dabei nur die Netzwerkadresse an Google, keine Spieldaten)</label></p><p>Grenzen: Es klappt nicht in jedem Netz. Manche Gast-WLANs und Mobilfunknetze blocken die direkte Verbindung. Die Fernsperre wirkt nur, solange beide Geräte verbunden sind, und bleibt danach nur bestehen, wenn die Sperre schon aktiv war.</p>`);root.appendChild(d);
    d.querySelectorAll('.rolebtn').forEach(b=>b.onclick=()=>{SH.store.set('kp.role',b.dataset.r);d.querySelectorAll('.rolebtn').forEach(x=>x.classList.toggle('on',x===b))});
    const cb=d.querySelector('#stun');cb.checked=SH.store.get('kp.stun',true);cb.onchange=()=>SH.store.set('kp.stun',cb.checked);d.querySelector('#a').onclick=startA;d.querySelector('#b').onclick=startB}
  function remoteBox(){const d=$('<h3>Fernsperre für Pauls Gerät</h3><p id="rs"></p><div class="row"><button class="play" data-k="30">30 Minuten</button><button class="play" data-k="60">1 Stunde</button><button class="play" data-k="morgen">Bis morgen</button><button class="ghost" data-k="0">Bis ich entsperre</button><button class="ghost" data-k="unlock">Entsperren</button></div><div class="row"><button class="ghost" id="cht">Chat</button></div><p>Die Sperre wird sofort auf Pauls Gerät gesetzt und bleibt dort auch bestehen, wenn die Verbindung später endet. Entsperren geht aus der Ferne nur, solange beide Geräte verbunden sind. Sonst mit der PIN direkt auf Pauls Gerät.</p>');
    const rs=d.querySelector('#rs'),paint=()=>{const l=LINK.peerLock;rs.textContent=l?(l.locked?'Pauls Gerät ist gesperrt'+(l.until?' bis '+new Date(l.until).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'')+'.':'Pauls Gerät ist nicht gesperrt.'):'Status von Pauls Gerät: wird geladen …'};paint();const ct=d.querySelector('#cht'),pc2=()=>{ct.textContent=LINK.peerChat!==false?'💬 Chat ist an (ausschalten)':'💬 Chat ist aus (einschalten)'};pc2();ct.onclick=()=>{LINK.send({t:'chatcfg',on:LINK.peerChat===false});ct.textContent='…'};const plf=()=>{paint();pc2()};LINK.on('peerlock',plf);offs.push(()=>LINK.off('peerlock',plf));
    d.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){LINK.send({t:'lock',k:b.dataset.k});rs.textContent='Befehl gesendet …'}});return d}
  const offs=[];const stl=()=>{if(view==='home'||LINK.state==='connected')home()};LINK.on('state',stl);offs.push(()=>LINK.off('state',stl));const sy=()=>{if(view==='home')home()};LINK.on('sync',sy);offs.push(()=>LINK.off('sync',sy));LINK.on('hello',sy);offs.push(()=>LINK.off('hello',sy));
  async function startA(){clear();view='pair';LINK.pairMode=FM?'freund':'normal';const U=ui();root.appendChild(U.el);U.status('Code wird erstellt …');
    try{await load(libs[0]);const pc=new RTCPeerConnection(ICE()),dc=pc.createDataChannel('sync');LINK.attach(pc,dc);await pc.setLocalDescription(await pc.createOffer());await gather(pc);const code=await pack({t:'o',s:pc.localDescription.sdp});
      clear();root.appendChild(codeBox('1. Diesen Code zeigen','Auf dem anderen Gerät „Dieses Gerät antwortet“ wählen und diesen Code scannen oder den Text einfügen.',code));
      root.appendChild(inputBox('2. Antwort einlesen','Das andere Gerät zeigt dann einen Antwort-Code. Scanne ihn hier oder füge den Text ein.',async txt=>{try{const a=await unpack(txt);if(a.t!=='a')throw new Error('Das ist nicht der Antwort-Code.');U.status('Verbinde …');await pc.setRemoteDescription({type:'answer',sdp:a.s})}catch(e){U.fail(e.message||'Code unlesbar.')}}));root.appendChild(U.el);U.status('Warte auf die Antwort …');root.appendChild(cancel())}
    catch(e){U.fail('Das ging nicht: '+(e.message||e))}}
  async function startB(){clear();view='pair';LINK.pairMode=FM?'freund':'normal';const U=ui();const inp=inputBox('1. Code vom anderen Gerät einlesen','Wähle auf dem anderen Gerät „Dieses Gerät startet“. Scanne den QR-Code hier oder füge den Text ein.',async txt=>{
      try{const o=await unpack(txt);if(o.t!=='o')throw new Error('Das ist nicht der Start-Code.');clear();root.appendChild(U.el);U.status('Antwort wird erstellt …');await load(libs[0]);const pc=new RTCPeerConnection(ICE());pc.ondatachannel=e=>LINK.attach(pc,e.channel);await pc.setRemoteDescription({type:'offer',sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);const code=await pack({t:'a',s:pc.localDescription.sdp});
        clear();root.appendChild(codeBox('2. Antwort-Code zeigen','Scanne diesen Code auf dem anderen Gerät mit „Antwort einlesen“ oder schicke den Text.',code));root.appendChild(U.el);U.status('Warte auf das andere Gerät …');const bk=cancel();root.appendChild(bk);pcB=pc}
      catch(e){clear();root.appendChild(U.el);U.fail(e.message||'Code unlesbar.')}});root.appendChild(inp);const bk=document.createElement('button');bk.className='ghost';bk.textContent='Zurück';bk.onclick=home;root.appendChild(bk)}
  let pcB=null;
  home();
  return{key(){},pause(){},sound(){},stop(){gone=true;stopScan();offs.forEach(f=>f())}};
 }});
{const base=SH.games.find(g=>g.id==='koppeln');SH.add({...base,id:'freunde',name:'Mit Freund spielen',parent:false,color:'#ff7a2f',tag:'Zu zweit',cat:'zweit',meta:'Ohne PIN',go:'Koppeln',desc:'Verbinde dein Gerät mit dem eines Freundes für Duelle zu zweit. Ohne PIN, ohne Datenaustausch.',help:'Gerät 1 zeigt einen QR-Code, Gerät 2 scannt ihn und zeigt einen Antwort-Code, Gerät 1 scannt ihn. Danach das Funken-Duell öffnen. Es werden keine Spielstände getauscht, es gibt keinen Chat und keine Sperre. Wenn das Scannen nicht klappt, kannst du den Text-Code kopieren und per Nachricht schicken.',mount:(box,api)=>base.mount(box,api,'freund')})}
}
