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

SH.add({id:'koppeln',name:'Geräte koppeln',color:'#5aa8ff',parent:true,tag:'Eltern',
 desc:'Zwei Geräte verbinden und Bestenlisten, Funken, Skins und Bewertungen abgleichen. Direkt zwischen den Geräten, ohne Server.',
 help:'Beide Geräte müssen gleichzeitig online sein und diese Seite offen haben. Gerät 1 zeigt einen QR-Code, Gerät 2 scannt ihn und zeigt einen Antwort-Code, Gerät 1 scannt ihn. Wenn das Scannen nicht klappt, kannst du den Text-Code kopieren und per Nachricht schicken. Beim Abgleich geht nichts verloren: Bestenlisten werden zusammengelegt, bei Bestwerten gilt der bessere, bei Funken der höhere Stand, Skins werden vereinigt.',
 boards:[],meta:'Daten abgleichen',go:'Öffnen',
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#102a44"/><rect x="40" y="50" width="86" height="110" rx="12" fill="#5aa8ff"/><rect x="48" y="62" width="70" height="80" rx="6" fill="#102a44"/><rect x="190" y="70" width="100" height="70" rx="10" fill="#7be36a"/><rect x="198" y="78" width="84" height="54" rx="5" fill="#102a44"/><path d="M130 100h56" stroke="#ffd23f" stroke-width="6" stroke-dasharray="8 8"/><g fill="#5aa8ff"><rect x="58" y="76" width="10" height="10"/><rect x="74" y="76" width="10" height="10"/><rect x="58" y="92" width="10" height="10"/><rect x="90" y="108" width="10" height="10"/></g></svg>',
 mount(box){
  const libs=['lib/qrcode.js?v=23','lib/jsQR.js?v=23'];
  const load=src=>new Promise((res,rej)=>{if(document.querySelector('script[data-lib="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.dataset.lib=src;s.onload=res;s.onerror=()=>rej(new Error('Bibliothek fehlt'));document.head.appendChild(s)});
  if(!document.getElementById('kpcss')){const st=document.createElement('style');st.id='kpcss';st.textContent='.kp{max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:14px}.kp .box{background:var(--panel);border-radius:var(--r);padding:18px;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:12px}.kp h3{font-size:24px}.kp p{margin:0;color:var(--soft)}.kp .row{display:flex;gap:10px;flex-wrap:wrap}.kp textarea{width:100%;min-height:90px;border-radius:12px;border:1px solid var(--line);background:rgba(127,127,127,.12);color:var(--ink);font:12px/1.3 ui-monospace,monospace;padding:10px;word-break:break-all}.kp canvas.qr{width:min(100%,340px);aspect-ratio:1;image-rendering:pixelated;align-self:center;border-radius:12px;background:#fff}.kp video{width:100%;max-height:340px;border-radius:14px;background:#000;object-fit:cover}.kp .st{font-weight:800;color:var(--ink)}.kp .ok{color:#2fbf71}.kp .err{color:#ff5f7e}.kp ul{margin:0;padding-left:20px;color:var(--soft)}';document.head.appendChild(st)}
  const root=document.createElement('div');root.className='kp';box.appendChild(root);
  let pc=null,dc=null,stream=null,scanRaf=0,gone=false;
  const $=(h)=>{const d=document.createElement('div');d.className='box';d.innerHTML=h;return d};
  const clear=()=>{stopScan();root.innerHTML=''};
  function stopScan(){cancelAnimationFrame(scanRaf);if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
  function closeConn(){try{dc&&dc.close()}catch(e){}try{pc&&pc.close()}catch(e){}pc=dc=null}
  const ICE=()=>({iceServers:SH.store.get('kp.stun',true)?[{urls:'stun:stun.l.google.com:19302'}]:[]});
  function gather(p){return new Promise(res=>{if(p.iceGatheringState==='complete')return res();const to=setTimeout(res,4500);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(to);res()}})})}
  function drawQR(text){const cv=document.createElement('canvas');cv.className='qr';let q=null;for(const lvl of['L']){try{q=qrcode(0,lvl);q.addData(text,'Byte');q.make()}catch(e){q=null}}
    if(!q)return null;const n=q.getModuleCount(),m=4,px=Math.max(4,Math.floor(680/(n+2*m)));cv.width=cv.height=(n+2*m)*px;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#000';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))c.fillRect((x+m)*px,(y+m)*px,px,px);return cv}
  function copy(t,btn){const done=ok=>{btn.textContent=ok?'Kopiert ✓':'Text markieren und kopieren';setTimeout(()=>btn.textContent='Text kopieren',2000)};(navigator.clipboard?navigator.clipboard.writeText(t).then(()=>done(true),()=>done(false)):Promise.resolve(done(false)))}
  /* Kamera */
  async function scan(onCode,holder,label){
    try{await load(libs[1])}catch(e){return label('Der Scanner konnte nicht geladen werden. Nutze den Text-Code.')}
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return label('Dieser Browser erlaubt keine Kamera hier. Nutze den Text-Code.');
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}catch(e){return label('Kamera nicht erlaubt. Erlaube sie oder nutze den Text-Code.')}
    const v=document.createElement('video');v.setAttribute('playsinline','');v.muted=true;v.srcObject=stream;holder.appendChild(v);await v.play().catch(()=>{});
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});label('Halte die Kamera auf den QR-Code …');
    const tick=()=>{if(gone||!stream)return;if(v.readyState>=2&&v.videoWidth){const sc=Math.min(1,640/v.videoWidth);cv.width=v.videoWidth*sc;cv.height=v.videoHeight*sc;cx.drawImage(v,0,0,cv.width,cv.height);const im=cx.getImageData(0,0,cv.width,cv.height),r=jsQR(im.data,im.width,im.height,{inversionAttempts:'dontInvert'});if(r&&r.data){stopScan();v.remove();onCode(r.data);return}}scanRaf=requestAnimationFrame(tick)};tick()}
  /* Abgleich */
  function snapshot(){const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('spielhalle.')){try{o[k.slice(11)]=JSON.parse(localStorage.getItem(k))}catch(e){}}}return o}
  function applyRemote(r){const local=snapshot(),{out,changed}=merge(local,r);for(const k of Object.keys(out))if(JSON.stringify(out[k])!==JSON.stringify(local[k]))SH.store.set(k,out[k]);return changed}
  function wire(ch,ui){let buf='',sent=false,got=false,fin=false;
    const finish=()=>{if(fin||!sent||!got)return;fin=true;ui.done(buf2)};let buf2=0;
    ch.onopen=()=>{ui.status('Verbunden. Gleiche ab …');const data=JSON.stringify(snapshot());const N=12000;ch.send('S'+Math.ceil(data.length/N));for(let i=0;i<data.length;i+=N)ch.send('D'+data.slice(i,i+N));ch.send('E');sent=true;finish()};
    ch.onmessage=e=>{const m=String(e.data),t=m[0];if(t==='S')buf='';else if(t==='D')buf+=m.slice(1);else if(t==='E'){try{buf2=applyRemote(JSON.parse(buf));got=true;finish()}catch(x){ui.fail('Die Daten vom anderen Gerät waren unlesbar.')}}};
    ch.onclose=()=>{if(!fin)ui.fail('Die Verbindung wurde getrennt, bevor alles ankam.')};}
  function watch(p,ui){p.oniceconnectionstatechange=()=>{if(p.iceConnectionState==='failed')ui.fail('Die Geräte finden sich in diesem Netz nicht. Probiere dasselbe WLAN, oder schalte „Hilfsserver“ ein.')}}
  /* Bildschirme */
  function home(){clear();closeConn();const d=$(`<h3>Geräte koppeln</h3><p>Damit gleichst du die Spielstände von zwei Geräten ab, zum Beispiel Pauls iPad und dein Handy. Es läuft direkt zwischen den Geräten, nichts wird auf einem Server gespeichert. Beide Geräte müssen gleichzeitig online sein und diese Seite offen haben.</p><div class="row"><button class="play" id="a">Dieses Gerät startet</button><button class="ghost" id="b">Dieses Gerät antwortet</button></div><p><label><input type="checkbox" id="stun"> Hilfsserver benutzen (hilft in manchen Netzen, schickt dabei nur die Netzwerkadresse an Google, keine Spieldaten)</label></p><p>Grenzen: Es klappt nicht in jedem Netz. Manche Gast-WLANs und Mobilfunknetze blocken die direkte Verbindung. Dann hilft derselbe WLAN-Name oder der Hilfsserver.</p>`);root.appendChild(d);
    const cb=d.querySelector('#stun');cb.checked=SH.store.get('kp.stun',true);cb.onchange=()=>SH.store.set('kp.stun',cb.checked);d.querySelector('#a').onclick=startA;d.querySelector('#b').onclick=startB}
  function ui(){const st=document.createElement('div');st.className='st';st.dataset.main='1';return{el:st,status:t=>{st.className='st';st.textContent=t},fail:t=>{st.className='st err';st.textContent=t;addBack()},done:n=>{st.className='st ok';st.textContent=n?'Fertig! Es wurden '+n+' Einträge zusammengeführt.':'Fertig! Beide Geräte waren schon auf dem gleichen Stand.';SH.jingle&&SH.jingle();addBack(true)}}}
  function addBack(ok){if(root.querySelector('.back'))return;const b=document.createElement('button');b.className='ghost back';b.textContent=ok?'Schließen':'Zurück';b.onclick=home;root.appendChild(b);closeConn()}
  function codeBox(title,desc,code){const d=$(`<h3>${title}</h3><p>${desc}</p>`);const cv=code.length<2000&&window.qrcode?drawQR(code):null;if(cv)d.appendChild(cv);else{const p=document.createElement('p');p.textContent='Der QR-Code ist zu groß. Nutze den Text-Code.';d.appendChild(p)}
    const ta=document.createElement('textarea');ta.readOnly=true;ta.value=code;d.appendChild(ta);const r=document.createElement('div');r.className='row';const cp=document.createElement('button');cp.className='ghost';cp.textContent='Text kopieren';cp.onclick=()=>{ta.select();copy(code,cp)};r.appendChild(cp);d.appendChild(r);return d}
  function inputBox(title,desc,onCode){const d=$(`<h3>${title}</h3><p>${desc}</p>`);const holder=document.createElement('div');const lab=document.createElement('div');lab.className='st';const ta=document.createElement('textarea');ta.placeholder='Code hier einfügen …';const r=document.createElement('div');r.className='row';
    const sc=document.createElement('button');sc.className='play';sc.textContent='📷 QR-Code scannen';const ok=document.createElement('button');ok.className='ghost';ok.textContent='Text-Code verwenden';r.append(sc,ok);d.append(holder,lab,r,ta);
    sc.onclick=()=>{holder.innerHTML='';scan(onCode,holder,t=>lab.textContent=t)};ok.onclick=()=>{if(ta.value.trim())onCode(ta.value)};return d}
  async function startA(){clear();const U=ui();root.appendChild(U.el);U.status('Code wird erstellt …');
    try{await load(libs[0]);pc=new RTCPeerConnection(ICE());dc=pc.createDataChannel('sync');wire(dc,U);watch(pc,U);await pc.setLocalDescription(await pc.createOffer());await gather(pc);const code=await pack({t:'o',s:pc.localDescription.sdp});
      clear();root.appendChild(codeBox('1. Diesen Code zeigen','Auf dem anderen Gerät „Dieses Gerät antwortet“ wählen und diesen Code scannen oder den Text einfügen.',code));
      root.appendChild(inputBox('2. Antwort einlesen','Das andere Gerät zeigt dann einen Antwort-Code. Scanne ihn hier oder füge den Text ein.',async txt=>{try{const a=await unpack(txt);if(a.t!=='a')throw new Error('Das ist nicht der Antwort-Code.');U.status('Verbinde …');await pc.setRemoteDescription({type:'answer',sdp:a.s})}catch(e){U.fail(e.message||'Code unlesbar.')}}));root.appendChild(U.el);U.status('Warte auf die Antwort …');
      const bk=document.createElement('button');bk.className='ghost';bk.textContent='Abbrechen';bk.onclick=home;root.appendChild(bk)}
    catch(e){U.fail('Das ging nicht: '+(e.message||e))}}
  async function startB(){clear();const U=ui();const inp=inputBox('1. Code vom anderen Gerät einlesen','Wähle auf dem anderen Gerät „Dieses Gerät startet“. Scanne den QR-Code hier oder füge den Text ein.',async txt=>{
      try{const o=await unpack(txt);if(o.t!=='o')throw new Error('Das ist nicht der Start-Code.');clear();root.appendChild(U.el);U.status('Antwort wird erstellt …');await load(libs[0]);pc=new RTCPeerConnection(ICE());watch(pc,U);pc.ondatachannel=e=>{dc=e.channel;wire(dc,U)};await pc.setRemoteDescription({type:'offer',sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());await gather(pc);const code=await pack({t:'a',s:pc.localDescription.sdp});
        clear();root.appendChild(codeBox('2. Antwort-Code zeigen','Scanne diesen Code auf dem anderen Gerät mit „Antwort einlesen“ oder schicke den Text.',code));root.appendChild(U.el);U.status('Warte auf das andere Gerät …');const bk=document.createElement('button');bk.className='ghost';bk.textContent='Abbrechen';bk.onclick=home;root.appendChild(bk)}
      catch(e){clear();root.appendChild(U.el);U.fail(e.message||'Code unlesbar.')}});root.appendChild(inp);const bk=document.createElement('button');bk.className='ghost';bk.textContent='Zurück';bk.onclick=home;root.appendChild(bk)}
  home();
  return{key(){},pause(){},sound(){},stop(){gone=true;stopScan();closeConn()}};
 }});
}
