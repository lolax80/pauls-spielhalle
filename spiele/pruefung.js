/* Prüfungstrainer: Aufgabenpakete aus pakete/*.json als Lernspiel oder Probe-Prüfung */
{
const FC={Mathe:'#ffd23f',Latein:'#ff9548',Englisch:'#5aa8ff',Deutsch:'#ff5f7e',Bio:'#7be36a',Biologie:'#7be36a',Erdkunde:'#3fe0c5',Geschichte:'#c58bff',Physik:'#5ad1ff',Französisch:'#ff7ac0'};
const fcol=f=>FC[f]||'#b07cff';
const norm=s=>String(s).toLowerCase().replace(/[−–]/g,'-').replace(/,/g,'.').replace(/€/g,'').replace(/\s+/g,' ').trim().replace(/\.$/,'').replace(/\s*([=/])\s*/g,'$1');
const PCSS=`.pk{width:min(100%,820px);display:flex;flex-direction:column;gap:16px}
.pkl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:14px}
.pkc{background:var(--panel);border-radius:20px;padding:18px;text-align:start;color:var(--ink);box-shadow:var(--sh),inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:6px;min-height:150px;border-top:6px solid var(--c)}
.pkc:hover{transform:translateY(-3px)}
.pkc .f{align-self:flex-start;background:var(--c);color:#1a0d38;border-radius:99px;padding:2px 10px;font-size:13px;font-weight:900}
.pkc b{font:400 21px/1.15 "Lilita One",Nunito}
.pkc small{color:var(--soft);font-size:14px}
.pkinfo{background:var(--panel);border-radius:22px;padding:20px;box-shadow:inset 0 0 0 1px var(--line)}
.pkinfo h3{font-size:30px;color:var(--c)}
.pkinfo p{color:var(--soft);margin:6px 0 14px}
.pkb{display:flex;gap:10px;flex-wrap:wrap}
.pkk{margin:6px 0 0;font:400 20px "Lilita One",Nunito;color:var(--soft)}
.pkhow{color:var(--soft);font-size:14px;background:rgba(255,255,255,.04);border-radius:16px;padding:12px 16px}
.ex{background:linear-gradient(180deg,#2c1d62,#1e1446);border-radius:26px;padding:clamp(18px,4vw,30px);box-shadow:var(--sh),inset 0 0 0 1px var(--line)}
.ex .top{display:flex;justify-content:space-between;color:var(--soft);font-size:14px;margin-bottom:8px;gap:10px}
.ex .bar{height:8px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;margin-bottom:16px}.ex .bar i{display:block;height:100%;background:var(--c);border-radius:9px}
.ex .q{font:400 clamp(22px,4.6vw,36px)/1.2 "Lilita One",Nunito;margin-bottom:18px;overflow-wrap:anywhere}
.ex form{display:flex;gap:10px;margin:0}
.fb{margin-top:16px;border-radius:16px;padding:14px 16px;animation:enter .3s}
.fb.ok{background:rgba(63,224,197,.15);box-shadow:inset 0 0 0 2px var(--mint)}.fb.no{background:rgba(255,95,126,.14);box-shadow:inset 0 0 0 2px #ff5f7e}
.fb b{display:block;font-size:18px;margin-bottom:4px}.fb p{margin:0;color:#efe6ff}
.res{display:grid;grid-template-columns:auto minmax(0,1fr);gap:22px;align-items:center}
.ring{width:150px;height:150px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--c) calc(var(--p)*1%),rgba(255,255,255,.1) 0)}
.ring span{width:118px;height:118px;border-radius:50%;background:#221650;display:grid;place-items:center;font:400 38px "Lilita One"}
.tb{display:grid;gap:8px}.tb div{display:grid;grid-template-columns:minmax(0,9em) minmax(0,1fr) 3.5em;gap:10px;align-items:center;font-size:14px}
.tb s{display:block;height:12px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden;text-decoration:none}.tb s i{display:block;height:100%;border-radius:9px}
.tb em{font-style:normal;text-align:end;color:var(--soft)}
.wl{margin:16px 0 0;padding-left:20px}.wl li{margin:8px 0;color:var(--soft)}.wl li b{color:var(--ink)}
@media(max-width:560px){.res{grid-template-columns:1fr;justify-items:center}}`;
SH.add({id:'pruefung',name:'Prüfungstrainer',color:'#7be36a',school:true,tag:'Für die nächste Arbeit',meta:'Aufgaben nach Fächern',go:'Üben',
 desc:'Üb genau den Stoff für deine nächste Arbeit: als Lernspiel mit Combos oder als Probe-Prüfung mit Auswertung und Erklärungen.',
 help:'Wähle ein Aufgabenpaket. Im Lernspiel geht es um Tempo und Combos. In der Probe-Prüfung hast du keine Zeit-Hetze, bekommst zu jeder Aufgabe eine Erklärung und siehst am Ende, welche Themen du noch üben solltest.',
 boards:[],
 art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#173a2a"/><rect x="92" y="22" width="136" height="148" rx="12" fill="#f6f0ff"/><rect x="128" y="14" width="64" height="20" rx="8" fill="#7be36a"/>${[0,1,2,3].map(i=>`<rect x="108" y="${50+i*28}" width="16" height="16" rx="4" fill="none" stroke="#2a1250" stroke-width="3"/>${i<3?`<path d="M111 ${58+i*28}l4 4 8-9" stroke="#1f9c86" stroke-width="3.5" fill="none" stroke-linecap="round"/>`:''}<rect x="132" y="${54+i*28}" width="${[76,60,70,50][i]}" height="8" rx="4" fill="#cfc4ea"/>`).join('')}<circle cx="252" cy="140" r="22" fill="#ffd23f"/><text x="252" y="148" text-anchor="middle" font-family="Lilita One,Nunito" font-size="22" fill="#3a2a00">A+</text></svg>`,
 mount(box,api){
  if(!document.getElementById('pcss2')){const st=document.createElement('style');st.id='pcss2';st.textContent=PCSS;document.head.appendChild(st)}
  let packs=[],inner=null,gone=false,ex=null;
  const wrap=document.createElement('div');wrap.className='pk';box.appendChild(wrap);
  const esc=SH.esc;
  function clear(){if(inner&&inner.stop)inner.stop();inner=null;ex=null;box.innerHTML='';box.appendChild(wrap);wrap.innerHTML=''}
  async function load(){wrap.innerHTML='<p class="note">Aufgabenpakete werden geladen …</p>';
    try{const r=await fetch('pakete/index.json',{cache:'no-cache'});const idx=await r.json();
      packs=(await Promise.all((idx.pakete||[]).map(f=>fetch('pakete/'+encodeURIComponent(f),{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null)))).filter(p=>p&&Array.isArray(p.fragen)&&p.fragen.length);
      if(!gone)list()}
    catch(e){if(!gone)wrap.innerHTML='<p class="note">Die Aufgabenpakete konnten nicht geladen werden. Bist du online?</p>'}}
  const ORDER=['Mathe','Englisch','Latein','Deutsch'];
  const isEx=p=>p.quelle?p.quelle==='beispiel':/^beispiel/i.test(p.titel||'');
  let tab='eigen',lastFach=null;
  function subjects(){const m={};for(const p of packs){const f=p.fach||'Anderes';(m[f]=m[f]||[]).push(p)}
    return Object.keys(m).sort((a,b)=>{const x=ORDER.indexOf(a),y=ORDER.indexOf(b);return(x<0?99:x)-(y<0?99:y)||a.localeCompare(b,'de')}).map(f=>({f,ps:m[f]}))}
  function list(){clear();lastFach=null;const subs=subjects();
    wrap.innerHTML=`<div class="pkl">${subs.map((s,i)=>{const ex=s.ps.filter(isEx).length,ei=s.ps.length-ex;return`<button class="pkc" data-i="${i}" style="--c:${fcol(s.f)}"><span class="f">${esc(s.f)}</span><b>${esc(s.f)}</b><small>${ei?ei+(ei===1?' eigenes Paket':' eigene Pakete'):'Noch keine eigenen Aufgaben'}${ex?' · '+ex+(ex===1?' Beispiel':' Beispiele'):''}</small></button>`}).join('')}</div>
    <div class="pkhow"><b>Neuer Stoff für die nächste Arbeit?</b> Mama oder Papa machen ein Foto von der Checkliste oder der Lektion und schicken es an Claude. Daraus wird ein neues Paket, und nach dem Neuladen steht es im passenden Fach unter „Eigene Aufgaben“.</div>`;
    wrap.querySelector('.pkl').addEventListener('click',e=>{const b=e.target.closest('.pkc');if(b){SH.click();const s=subs[+b.dataset.i];tab=s.ps.some(p=>!isEx(p))?'eigen':'beispiel';subject(s.f)}})}
  function packBtn(p,i){return`<button class="pkc" data-i="${i}" style="--c:${fcol(p.fach)}"><b>${esc(p.titel||'Paket')}</b><small>${p.fragen.length} Aufgaben${p.arbeit?' · '+esc(p.arbeit):''}</small></button>`}
  function subject(f){clear();lastFach=f;const ps=packs.filter(p=>(p.fach||'Anderes')===f),ex=ps.filter(isEx),own=ps.filter(p=>!isEx(p));
    wrap.style.setProperty('--c',fcol(f));let h=`<div><button class="ghost" id="pkback">← Alle Fächer</button></div><div class="pkinfo"><h3>${esc(f)}</h3><div class="pkb"><button class="${tab==='eigen'?'play':'ghost'}" data-t="eigen">Eigene Aufgaben (${own.length})</button><button class="${tab==='beispiel'?'play':'ghost'}" data-t="beispiel">Beispiele von Claude (${ex.length})</button></div></div>`;
    if(tab==='eigen'){h+=own.length?`<div class="pkl">${own.map(p=>packBtn(p,packs.indexOf(p))).join('')}</div>`:`<div class="pkhow">Hier ist noch nichts. Schickt ein Foto von der Checkliste an Claude, dann entsteht ein Paket für ${esc(f)}.</div>`}
    else{const ks=[...new Set(ex.map(p=>p.klasse||0))].sort((a,b)=>a-b);h+=ex.length?ks.map(k=>`<h4 class="pkk">${k?'Klasse '+k:'Ohne Klassenstufe'}</h4><div class="pkl">${ex.filter(p=>(p.klasse||0)===k).map(p=>packBtn(p,packs.indexOf(p))).join('')}</div>`).join(''):`<div class="pkhow">Für ${esc(f)} gibt es noch keine Beispiele von Claude. Sag Bescheid, wenn welche entstehen sollen.</div>`}
    wrap.innerHTML=h;
    wrap.querySelector('#pkback').onclick=()=>{SH.click();list()};
    wrap.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{SH.click();tab=b.dataset.t;subject(f)});
    wrap.querySelectorAll('.pkl').forEach(l=>l.addEventListener('click',e=>{const b=e.target.closest('.pkc');if(b){SH.click();show(packs[+b.dataset.i])}}))}
  function show(p){clear();const mc=p.fragen.filter(f=>f.typ!=='eingabe'&&Array.isArray(f.antworten)&&f.antworten.length>=2),themes=[...new Set(p.fragen.map(f=>f.thema||'Allgemein'))];
    wrap.style.setProperty('--c',fcol(p.fach));
    wrap.innerHTML=`<div><button class="ghost" id="pkback">← ${esc(p.fach||'Fach')}</button></div><div class="pkinfo"><h3>${esc(p.titel)}</h3><p>${esc(p.fach)} · ${p.fragen.length} Aufgaben · Themen: ${themes.map(esc).join(', ')}</p>
      <div class="pkb"><button class="play" id="pkexam">Probe-Prüfung</button><button class="ghost" id="pkgame" ${mc.length<4?'disabled title="Dafür braucht das Paket mindestens 4 Auswahl-Aufgaben"':''}>Lernspiel mit Combos</button></div></div>`;
    wrap.querySelector('#pkback').onclick=()=>{SH.click();subject(p.fach||'Anderes')};
    wrap.querySelector('#pkexam').onclick=()=>{SH.click();exam(p,SH.shuf(p.fragen))};
    wrap.querySelector('#pkgame').onclick=()=>{SH.click();game(p,mc)}}
  function game(p,mc){clear();wrap.innerHTML='<div><button class="ghost" id="pkback">← Zurück zum Paket</button></div>';wrap.querySelector('#pkback').onclick=()=>{SH.click();show(p)};
    const host=document.createElement('div');host.style.cssText='display:flex;flex-direction:column;align-items:center;gap:14px;width:100%';box.appendChild(host);
    const id='pk-'+String(p.id||p.titel).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40);
    inner=SH.quiz({id,name:p.titel,color:fcol(p.fach),kind:c=>c.thema||p.fach,
      gen:()=>{const f=mc[Math.random()*mc.length|0],r=f.antworten[f.richtig|0];const q=SH.mkq(f.frage,r,f.antworten.filter((_,i)=>i!==(f.richtig|0)));q.thema=f.thema;return q},
      intro:{l:'Leicht: 90 Sekunden, Fehler kosten keine Zeit.',m:'Mittel: 60 Sekunden.',s:'Schwer: 45 Sekunden.'}})(host,api)}
  function exam(p,qs){clear();ex={p,qs,i:0,ans:[]};wrap.style.setProperty('--c',fcol(p.fach));step()}
  function step(){const{p,qs,i}=ex,f=qs[i],wahl=f.typ!=='eingabe';ex.opts=wahl?SH.shuf(f.antworten.map((a,k)=>({a,ok:k===(f.richtig|0)}))):null;ex.done=false;
    wrap.innerHTML=`<div><button class="ghost" id="pkback">← Abbrechen</button></div><div class="ex"><div class="top"><span>${esc(f.thema||p.fach)}</span><span>Aufgabe ${i+1} von ${qs.length}</span></div><div class="bar"><i style="width:${i/qs.length*100}%"></i></div>
      <div class="q">${esc(f.frage)}</div>${wahl?`<div class="qa">${ex.opts.map((o,k)=>`<button data-k="${k}"><span class="n">${k+1}</span>${esc(o.a)}</button>`).join('')}</div>`:`<form id="pkf"><input id="pki" autocomplete="off" placeholder="Deine Antwort" inputmode="${(f.loesung||[]).every(x=>/^[-−\d.,\s€x=]+$/.test(x))?'decimal':'text'}"><button class="play" type="submit">Prüfen</button></form>`}<div id="pkfb"></div></div>`;
    wrap.querySelector('#pkback').onclick=()=>{SH.click();show(p)};
    if(wahl)wrap.querySelector('.qa').addEventListener('click',e=>{const b=e.target.closest('button');if(b)judge(+b.dataset.k)});
    else{const fm=wrap.querySelector('#pkf');fm.addEventListener('submit',e=>{e.preventDefault();judge(fm.querySelector('input').value)});setTimeout(()=>fm.querySelector('input').focus({preventScroll:true}),50)}}
  function judge(v){if(ex.done)return;const f=ex.qs[ex.i];let ok,right;
    if(f.typ==='eingabe'){if(!String(v).trim())return;ok=(f.loesung||[]).some(l=>norm(l)===norm(v));right=(f.loesung||[''])[0]}
    else{const o=ex.opts[v];ok=o.ok;right=f.antworten[f.richtig|0];const bs=wrap.querySelectorAll('.qa button');bs.forEach((b,k)=>{b.disabled=true;if(ex.opts[k].ok)b.classList.add('ok')});if(!ok)bs[v].classList.add('no')}
    ex.done=true;ex.ans.push({f,ok,given:f.typ==='eingabe'?v:ex.opts[v].a});
    ok?SH.tone(780,.1,'triangle',.1,1170):SH.tone(220,.2,'sawtooth',.08,140);
    const last=ex.i===ex.qs.length-1;
    wrap.querySelector('#pkfb').innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'Richtig!':'Leider falsch. Richtig ist: '+esc(right)}</b>${f.erklaerung?`<p>${esc(f.erklaerung)}</p>`:''}</div><div class="row" style="margin-top:14px;justify-content:flex-end"><button class="play" id="pknx">${last?'Zur Auswertung':'Weiter'}</button></div>`;
    const nx=wrap.querySelector('#pknx');nx.onclick=()=>{SH.click();if(last)result();else{ex.i++;step()}};nx.focus({preventScroll:true})}
  function result(){const{p,ans}=ex,n=ans.length,r=ans.filter(a=>a.ok).length,pc=Math.round(r/n*100),by={};
    for(const a of ans){const t=a.f.thema||'Allgemein';by[t]=by[t]||[0,0];by[t][1]++;if(a.ok)by[t][0]++}
    const wrong=ans.filter(a=>!a.ok),weak=Object.entries(by).filter(([,v])=>v[0]/v[1]<.7).map(([t])=>t);
    const msg=pc>=90?'Du bist super vorbereitet!':pc>=70?'Sieht gut aus! Ein paar Sachen noch üben.':pc>=50?'Guter Anfang. Üb die schwachen Themen nochmal.':'Da geht noch was. Schau dir die Erklärungen an und probier es nochmal.';
    wrap.innerHTML=`<div><button class="ghost" id="pkback">← Zurück zum Paket</button></div><div class="ex"><div class="res"><div class="ring" style="--p:${pc}"><span>${pc} %</span></div><div><h3 style="font-size:32px;color:var(--c)">${r} von ${n} richtig</h3><p style="color:#efe6ff;margin:6px 0 14px">${msg}</p>
      <div class="tb">${Object.entries(by).map(([t,v])=>{const q=v[0]/v[1];return`<div><span>${esc(t)}</span><s><i style="width:${q*100}%;background:${q>=.7?'var(--mint)':q>=.5?'var(--gold)':'#ff5f7e'}"></i></s><em>${v[0]}/${v[1]}</em></div>`}).join('')}</div></div></div>
      ${weak.length?`<p style="margin:18px 0 0"><b>Das solltest du noch üben:</b> ${weak.map(esc).join(', ')}</p>`:''}
      ${wrong.length?`<ol class="wl">${wrong.map(a=>`<li><b>${esc(a.f.frage)}</b><br>Deine Antwort: ${esc(a.given)} · Richtig: <b>${esc(a.f.typ==='eingabe'?(a.f.loesung||[''])[0]:a.f.antworten[a.f.richtig|0])}</b>${a.f.erklaerung?'<br>'+esc(a.f.erklaerung):''}</li>`).join('')}</ol>`:''}
      <div class="row" style="margin-top:18px;justify-content:flex-start">${wrong.length?'<button class="play" id="pkw">Nur die Fehler nochmal</button>':''}<button class="ghost" id="pka">Ganze Prüfung nochmal</button></div></div>`;
    wrap.querySelector('#pkback').onclick=()=>{SH.click();show(p)};
    wrap.querySelector('#pka').onclick=()=>{SH.click();exam(p,SH.shuf(p.fragen))};
    const w=wrap.querySelector('#pkw');if(w)w.onclick=()=>{SH.click();exam(p,SH.shuf(wrong.map(a=>a.f)))};
    SH.jingle();api.finish({board:null,boardName:p.titel,label:`${r} von ${n} richtig (${pc} %)`,headline:pc>=90?'Klasse!':pc>=70?'Gut gemacht!':'Weiter üben!',funken:r},()=>{})}
  load();
  return{key(e,d){if(inner&&inner.key)return inner.key(e,d);if(!d||!ex||ex.done)return;const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(n>=0&&ex.opts&&ex.opts[n]&&e.target.tagName!=='INPUT'){e.preventDefault();judge(n)}},
    stop(){gone=true;if(inner&&inner.stop)inner.stop()}};
 }});
}
