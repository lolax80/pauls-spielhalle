/* Paarsuche: Karten umdrehen und Paare finden */
{
const SP=(cx,cy,R,r)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;d+=(i?'L':'M')+(cx+Math.cos(a)*q).toFixed(1)+' '+(cy+Math.sin(a)*q).toFixed(1)}return d+'Z'};
const SYM=[
 ['#ffd23f','<circle cx="20" cy="20" r="8.5"/><g stroke="#ffd23f" stroke-width="3.2" stroke-linecap="round"><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5 32 32M8 32l3.5-3.5M28.5 11.5 32 8"/></g>'],
 ['#c9d2ff','<path d="M25 5a15 15 0 1 0 10 24A12 12 0 0 1 25 5z"/>'],
 ['#ffb35c',`<path d="${SP(20,21,16,7)}"/>`],
 ['#ff5f7e','<path d="M20 34 6.5 20.5a8 8 0 0 1 13.5-10 8 8 0 0 1 13.5 10z"/>'],
 ['#5aa8ff','<path d="M20 4c6 9 11 15 11 21a11 11 0 0 1-22 0c0-6 5-12 11-21z"/>'],
 ['#7be36a','<path d="M8 33C8 15 18 6 34 6c0 17-9 27-26 27z"/><path d="M8 33 26 14" stroke="#2a7d3a" stroke-width="2.5"/>'],
 ['#ffe45c','<path d="M23 3 9 23h10l-3 14 15-21H21z"/>'],
 ['#3fe0c5','<path d="M20 4 35 20 20 36 5 20z"/><path d="M20 4v32M5 20h30" stroke="#0f5e5a" stroke-width="1.5" opacity=".5"/>'],
 ['#ff8a3d','<circle cx="20" cy="20" r="12" fill="none" stroke="#ff8a3d" stroke-width="6"/>'],
 ['#c58bff','<path d="M20 5 36 34H4z"/>'],
 ['#eef3ff','<path d="M11 31a7.5 7.5 0 0 1 0-15 10 10 0 0 1 19 3 6 6 0 0 1 0 12z"/>'],
 ['#ff9ad5','<g><circle cx="20" cy="10" r="6.5"/><circle cx="29.5" cy="17" r="6.5"/><circle cx="26" cy="28" r="6.5"/><circle cx="14" cy="28" r="6.5"/><circle cx="10.5" cy="17" r="6.5"/></g><circle cx="20" cy="20" r="5" fill="#ffd23f"/>']];
const svg=i=>`<svg viewBox="0 0 40 40" fill="${SYM[i][0]}" aria-hidden="true">${SYM[i][1]}</svg>`;
const NAMES=['Sonne','Mond','Stern','Herz','Tropfen','Blatt','Blitz','Kristall','Ring','Dreieck','Wolke','Blume'];
SH.add({id:'paare',name:'Paarsuche',color:'#5aa8ff',
 desc:'Dreh zwei Karten um. Passen sie zusammen, bleiben sie offen. Finde alle Paare mit möglichst wenig Zügen.',
 help:'Tippe oder klicke auf eine Karte, um sie umzudrehen. Mit der Tastatur: <kbd>Tab</kbd> zum Wählen und <kbd>Enter</kbd> zum Umdrehen. Weniger Züge und weniger Zeit bringen einen besseren Platz.',
 boards:[{id:'paare16',name:'Paarsuche: 16 Karten'},{id:'paare24',name:'Paarsuche: 24 Karten'}],
 art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#1b2d63"/><g transform="translate(70 40) rotate(-12)"><rect width="66" height="88" rx="10" fill="#7b4fd6" stroke="#fff" stroke-width="3"/><path d="${SP(33,44,14,6)}" fill="#ffd23f" opacity=".5"/></g><g transform="translate(130 30)"><rect width="66" height="88" rx="10" fill="#f6f0ff"/><g transform="translate(13 24) scale(1)">${'<path d="M20 34 6.5 20.5a8 8 0 0 1 13.5-10 8 8 0 0 1 13.5 10z" fill="#ff5f7e"/>'}</g></g><g transform="translate(196 44) rotate(12)"><rect width="66" height="88" rx="10" fill="#f6f0ff"/><g transform="translate(13 24)"><path d="M20 34 6.5 20.5a8 8 0 0 1 13.5-10 8 8 0 0 1 13.5 10z" fill="#ff5f7e"/></g></g></svg>`,
 mount(box,api){
  if(!document.getElementById('pcss')){const st=document.createElement('style');st.id='pcss';st.textContent=`
.pm{width:100%;align-items:center;display:flex;flex-direction:column;gap:14px}
.ptop{width:100%;max-width:760px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.ptop .sp{flex:1}
.pst{background:var(--panel);border-radius:14px;padding:6px 16px;box-shadow:inset 0 0 0 1px var(--line);min-width:90px}
.pst small{display:block;color:var(--soft);font-size:13px}.pst b{font:400 24px "Lilita One",Nunito}
.pg{display:grid;gap:clamp(6px,1.5vw,14px);grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.pc{aspect-ratio:3/4;perspective:700px;background:none;padding:0;min-height:0;border-radius:14px}
.pc .in{position:relative;width:100%;height:100%;transition:transform .4s cubic-bezier(.3,1.3,.5,1);transform-style:preserve-3d}
.pc.o .in{transform:rotateY(180deg)}
.pc .f,.pc .b{position:absolute;inset:0;border-radius:14px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:grid;place-items:center}
.pc .b{background:var(--cb,#7b4fd6);box-shadow:0 5px 0 rgba(0,0,0,.25),inset 0 0 0 3px rgba(255,255,255,.7)}
.pc .b::after{content:"";width:34%;aspect-ratio:1;background:rgba(255,255,255,.3);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.pc .f{background:#f6f0ff;transform:rotateY(180deg);box-shadow:0 5px 0 rgba(0,0,0,.25)}
.pc .f svg{width:62%;height:62%}
.pc.d .f{box-shadow:0 0 0 3px var(--mint),0 0 24px rgba(63,224,197,.5);animation:pdone .5s}
@keyframes pdone{50%{transform:rotateY(180deg) scale(1.08)}}
.pc.x .in{animation:pshake .35s}
@keyframes pshake{25%{translate:-5px}75%{translate:5px}}
@media(max-width:600px){.pg.n24{--n:4!important}}`;document.head.appendChild(st)}
  box.insertAdjacentHTML('beforeend',`<div class="pm"><div class="ptop"><div class="seg" id="pmd"><button data-n="16">16 Karten</button><button data-n="24">24 Karten</button></div><span class="sp"></span><div class="pst"><small>Züge</small><b id="pz">0</b></div><div class="pst"><small>Zeit</small><b id="pt">0 s</b></div><button class="ghost" id="pn">Neu</button></div><div class="pg" id="pg"></div></div>`);
  const q=id=>box.querySelector('#'+id),pg=q('pg');
  let n=SH.store.get('paare',16)===24?24:16,cards,open=[],moves,found,t0,tm=0,lock=false,gone=false;
  function deal(){clearInterval(tm);tm=0;t0=0;moves=0;found=0;open=[];lock=false;
    const k=n/2,ids=[...Array(12).keys()].sort(()=>Math.random()-.5).slice(0,k);cards=[...ids,...ids].sort(()=>Math.random()-.5);
    const sk=SH.skin(),cb=SH.skinCols(sk,0)[1];
    pg.style.setProperty('--n',n===16?4:6);pg.className='pg n'+n;const nar=innerWidth<=600&&n===24;pg.style.width=`min(100%, ${n===16?'56vh':nar?'36vh':'78vh'})`;
    pg.innerHTML=cards.map((s,i)=>`<button class="pc" data-i="${i}" style="--cb:${cb};animation:enter .4s ${i*25}ms backwards" aria-label="Karte ${i+1}, verdeckt"><span class="in"><span class="b"></span><span class="f">${svg(s)}</span></span></button>`).join('');
    q('pmd').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));stat()}
  function stat(){q('pz').textContent=moves;q('pt').textContent=(t0?Math.floor((Date.now()-t0)/1000):0)+' s'}
  function flip(b){if(lock||gone)return;const i=+b.dataset.i;if(b.classList.contains('o'))return;
    if(!t0){t0=Date.now();tm=setInterval(stat,500)}
    b.classList.add('o');b.setAttribute('aria-label','Karte '+(i+1)+': '+NAMES[cards[i]]);SH.tone(700,.05,'triangle',.05,900);open.push(b);
    if(open.length<2)return;moves++;stat();const[a,c]=open;open=[];
    if(cards[+a.dataset.i]===cards[+c.dataset.i]){a.classList.add('d');c.classList.add('d');found++;SH.tone(660,.12,'triangle',.1,1320);
      if(found===n/2){clearInterval(tm);const sec=Math.floor((Date.now()-t0)/1000);stat();SH.jingle();
        setTimeout(()=>{if(!gone)api.finish({board:'paare'+n,boardName:'Paarsuche: '+n+' Karten',score:-(moves*1000+Math.min(999,sec)),label:moves+' Züge · '+sec+' s',headline:moves<=n*.75?'Super Gedächtnis!':'Alle gefunden!',funken:n===16?8:15},deal)},700)}}
    else{lock=true;setTimeout(()=>{if(gone)return;for(const x of[a,c]){x.classList.add('x');x.classList.remove('o');x.setAttribute('aria-label','Karte '+(+x.dataset.i+1)+', verdeckt');setTimeout(()=>x.classList.remove('x'),400)}SH.tone(240,.08,'sine',.08);lock=false},800)}}
  pg.addEventListener('click',e=>{const b=e.target.closest('.pc');if(b)flip(b)});
  q('pmd').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;SH.click();n=+b.dataset.n;SH.store.set('paare',n);deal()});
  q('pn').onclick=()=>{SH.click();deal()};
  deal();
  return{stop(){gone=true;clearInterval(tm)}};
 }});
}
