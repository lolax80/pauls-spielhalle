/* Schulmodus: Quiz-Spiele für Mathe, Latein und Englisch (7. Klasse) */
{
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.random()*a.length|0];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* Aus richtiger Antwort und Ablenkern eine Frage mit 4 verschiedenen Antworten bauen */
function mk(q,right,wrong,extra){const opts=[String(right)];for(const w of shuf(wrong.map(String)))if(opts.length<4&&!opts.includes(w))opts.push(w);
  let k=1;while(opts.length<4&&extra){const w=String(extra(k++));if(!opts.includes(w))opts.push(w);if(k>50)break}
  const o=shuf(opts);return{q,opts:o,ok:o.indexOf(String(right)),right:String(right)}}
const num=n=>String(n).replace('-','−');
function near(r,spread){return k=>num(r+(k%2?1:-1)*Math.ceil(k/2)*spread)}
/* ---------- Mathe ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const frac=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n+'/'+d};
function math(d){
  const T={
    add(){const a=rnd(12,89),b=rnd(12,89);return mk(`${a} + ${b}`,a+b,[a+b+10,a+b-10,a+b+1,a+b-1],near(a+b,2))},
    sub(){const a=rnd(40,99),b=rnd(11,a-5);return mk(`${a} − ${b}`,a-b,[a-b+10,a-b-10,a-b+1,a-b-1].filter(x=>x>=0),near(a-b,2))},
    mul(){const a=rnd(3,10),b=rnd(3,10);return mk(`${a} · ${b}`,a*b,[a*b+a,a*b-a,a*b+b,(a+1)*(b-1)],near(a*b,1))},
    div(){const b=rnd(3,10),r=rnd(3,10);return mk(`${b*r} : ${b}`,r,[r+1,r-1,r+2,b],near(r,1))},
    neg(){const a=rnd(-15,15),b=rnd(-15,15),plus=Math.random()<.5,r=plus?a+b:a-b,bs=b<0?`(${num(b)})`:b;return mk(`${num(a)} ${plus?'+':'−'} ${bs}`,num(r),[num(-r),num(r+2),num(r-2),num(plus?a-b:a+b)],near(r,1))},
    mul2(){const a=rnd(12,48),b=rnd(3,9);return mk(`${a} · ${b}`,a*b,[a*b+b,a*b-b,a*b+10,a*b-10],near(a*b,1))},
    pct(){const p=pick([10,20,25,50,75]),base=pick([40,80,120,200,240,360,400,600]);const r=base*p/100;return mk(`${p} % von ${base}`,r,[r*2,r/2,base-r,r+10].filter(x=>Number.isInteger(x)),near(r,5))},
    eq1(){const x=rnd(2,20),a=rnd(3,30);return mk(`x + ${a} = ${x+a}   x = ?`,x,[x+a,x+1,x-1,a],near(x,2))},
    eq2(){const x=rnd(2,12),a=rnd(2,9);return mk(`${a}x = ${a*x}   x = ?`,x,[x+1,x-1,a*x-a,a],near(x,1))},
    ops(){const a=rnd(2,20),b=rnd(2,9),c=rnd(2,9);return mk(`${a} + ${b} · ${c}`,a+b*c,[(a+b)*c,a+b+c,a*b+c,a+b*c+1],near(a+b*c,2))},
    negmul(){const a=rnd(-9,9)||-3,b=rnd(-9,9)||4;return mk(`${num(a)} · ${b<0?`(${num(b)})`:b}`,num(a*b),[num(-a*b),num(a+b),num(a*b+1),num(a*b-1)],near(a*b,1))},
    fr(){const ds=[[2,4],[3,6],[2,3],[4,8],[3,4],[2,6],[4,12],[3,12],[6,12],[2,5]];const[d1,d2]=pick(ds),cp=d=>{let n;do{n=rnd(1,d-1)}while(gcd(n,d)!==1);return n},n1=cp(d1),n2=cp(d2),L=d1*d2/gcd(d1,d2),N=n1*L/d1+n2*L/d2;
      const r=frac(N,L);return mk(`${n1}/${d1} + ${n2}/${d2}`,r,[frac(n1+n2,d1+d2),frac(N+1,L),frac(N-1,L),frac(n1*n2,d1*d2)],k=>frac(N+k+1,L))},
    pct2(){const p=pick([5,15,30,40,60]),base=pick([20,40,60,80,120,200,300]);const r=base*p/100;return mk(`${p} % von ${base}`,r,[r+base/10,r-base/20,base-r,r*2].filter(x=>Number.isInteger(x)&&x>=0),near(r,3))},
    eq3(){const x=rnd(2,12),a=rnd(2,6),b=rnd(1,20);return mk(`${a}x + ${b} = ${a*x+b}   x = ?`,x,[x+1,x-1,(a*x+b)/a|0,x+2],near(x,1))},
    sq(){const a=rnd(11,20);return mk(`${a}²`,a*a,[a*2,a*a+a,a*a-a,a*a+10],near(a*a,1))}};
  const pool={l:['add','sub','mul','div','mul'],m:['neg','mul2','pct','eq1','eq2','div','neg'],s:['ops','negmul','fr','pct2','eq3','sq','fr']}[d];
  return T[pick(pool)]()}
/* ---------- Latein (Grundwortschatz 1./2. Lernjahr) ---------- */
const LAT={
 n:[['amicus','Freund'],['amica','Freundin'],['servus','Sklave'],['dominus','Herr'],['puella','Mädchen'],['puer','Junge'],['filius','Sohn'],['filia','Tochter'],['femina','Frau'],['vir','Mann'],['aqua','Wasser'],['via','Weg, Straße'],['villa','Landhaus'],['forum','Marktplatz'],['templum','Tempel'],['deus','Gott'],['dea','Göttin'],['terra','Land, Erde'],['patria','Heimat'],['bellum','Krieg'],['pax','Frieden'],['rex','König'],['urbs','Stadt'],['mater','Mutter'],['pater','Vater'],['frater','Bruder'],['soror','Schwester'],['equus','Pferd'],['ager','Acker, Feld'],['liber','Buch'],['verbum','Wort'],['nomen','Name'],['tempus','Zeit'],['corpus','Körper'],['vita','Leben'],['mors','Tod'],['homo','Mensch'],['populus','Volk'],['miles','Soldat'],['hostis','Feind'],['cibus','Speise, Essen'],['donum','Geschenk'],['periculum','Gefahr'],['gaudium','Freude'],['labor','Arbeit, Mühe'],['mare','Meer'],['insula','Insel'],['silva','Wald'],['lux','Licht'],['nox','Nacht'],['dies','Tag'],['annus','Jahr'],['caput','Kopf'],['manus','Hand'],['domus','Haus'],['ludus','Spiel, Schule']],
 v:[['amare','lieben'],['laborare','arbeiten'],['vocare','rufen'],['clamare','schreien, laut rufen'],['videre','sehen'],['habere','haben'],['tenere','halten'],['timere','fürchten'],['venire','kommen'],['audire','hören'],['dicere','sagen'],['ducere','führen'],['currere','laufen, eilen'],['legere','lesen'],['scribere','schreiben'],['esse','sein'],['posse','können'],['ire','gehen'],['dare','geben'],['stare','stehen'],['sedere','sitzen'],['ridere','lachen'],['respondere','antworten'],['rogare','fragen, bitten'],['exspectare','erwarten'],['pugnare','kämpfen'],['capere','fassen, nehmen'],['facere','machen, tun'],['vincere','siegen, besiegen'],['mittere','schicken'],['quaerere','suchen'],['dormire','schlafen'],['manere','bleiben'],['tacere','schweigen'],['spectare','betrachten']],
 a:[['magnus','groß'],['parvus','klein'],['bonus','gut'],['malus','schlecht'],['multus','viel'],['novus','neu'],['longus','lang'],['laetus','froh'],['pulcher','schön'],['miser','unglücklich, arm'],['clarus','berühmt, hell'],['semper','immer'],['numquam','niemals'],['saepe','oft'],['nunc','jetzt'],['hodie','heute'],['cras','morgen'],['heri','gestern'],['non','nicht'],['sed','aber'],['cur','warum'],['ubi','wo'],['quis','wer'],['sine','ohne'],['iam','schon'],['statim','sofort'],['diu','lange'],['mox','bald']]};
const PRON=['ich','du','er/sie/es','wir','ihr','sie'];
const FORMS=[
 ['am','a',['liebe','liebst','liebt','lieben','liebt','lieben']],['voc','a',['rufe','rufst','ruft','rufen','ruft','rufen']],['labor','a',['arbeite','arbeitest','arbeitet','arbeiten','arbeitet','arbeiten']],
 ['clam','a',['schreie','schreist','schreit','schreien','schreit','schreien']],['pugn','a',['kämpfe','kämpfst','kämpft','kämpfen','kämpft','kämpfen']],['rog','a',['frage','fragst','fragt','fragen','fragt','fragen']],
 ['vid','e',['sehe','siehst','sieht','sehen','seht','sehen']],['hab','e',['habe','hast','hat','haben','habt','haben']],['rid','e',['lache','lachst','lacht','lachen','lacht','lachen']],
 ['tim','e',['fürchte','fürchtest','fürchtet','fürchten','fürchtet','fürchten']],['tac','e',['schweige','schweigst','schweigt','schweigen','schweigt','schweigen']],['sed','e',['sitze','sitzt','sitzt','sitzen','sitzt','sitzen']],
 ['','esse',['bin','bist','ist','sind','seid','sind']]];
const END={a:['o','as','at','amus','atis','ant'],e:['eo','es','et','emus','etis','ent'],esse:['sum','es','est','sumus','estis','sunt']};
function vocab(list,toDe,label){const pos=pick(['n','n','v','a']),L=list[pos],w=pick(L),others=L.filter(x=>x!==w).map(x=>toDe?x[1]:x[0]);
  return mk(toDe?w[0]:w[1],toDe?w[1]:w[0],shuf(others).slice(0,6),null,label)}
function latForm(){const f=pick(FORMS),p=rnd(0,5),lat=f[0]+END[f[1]][p],de=i=>PRON[i]+' '+f[2][i];
  const wrong=[0,1,2,3,4,5].filter(i=>i!==p&&de(i)!==de(p)).map(de);return mk(lat,de(p),wrong)}
function latin(d){if(d==='l')return vocab(LAT,true);if(d==='m')return vocab(LAT,Math.random()<.5);return Math.random()<.55?latForm():vocab(LAT,false)}
/* ---------- Englisch (7. Klasse) ---------- */
const EN={
 n:[['dog','Hund'],['horse','Pferd'],['bird','Vogel'],['tree','Baum'],['flower','Blume'],['teacher','Lehrer/in'],['friend','Freund/in'],['uncle','Onkel'],['aunt','Tante'],['kitchen','Küche'],['bedroom','Schlafzimmer'],['garden','Garten'],['breakfast','Frühstück'],['bread','Brot'],['cheese','Käse'],['weather','Wetter'],['rain','Regen'],['snow','Schnee'],['cloud','Wolke'],['city','Großstadt'],['village','Dorf'],['street','Straße'],['money','Geld'],['holidays','Ferien'],['journey','Reise'],['beach','Strand'],['island','Insel'],['mountain','Berg'],['river','Fluss'],['week','Woche'],['month','Monat'],['Wednesday','Mittwoch'],['Thursday','Donnerstag'],['neighbour','Nachbar/in'],['ticket','Fahrkarte'],['luggage','Gepäck'],['key','Schlüssel'],['knife','Messer'],['spoon','Löffel'],['shoulder','Schulter'],['knee','Knie'],['ghost','Gespenst'],['castle','Burg, Schloss'],['library','Bücherei'],['sky','Himmel']],
 v:[['to buy','kaufen'],['to sell','verkaufen'],['to help','helfen'],['to win','gewinnen'],['to lose','verlieren'],['to forget','vergessen'],['to answer','antworten'],['to explain','erklären'],['to understand','verstehen'],['to wait','warten'],['to arrive','ankommen'],['to travel','reisen'],['to laugh','lachen'],['to cry','weinen'],['to climb','klettern'],['to choose','wählen, aussuchen'],['to throw','werfen'],['to catch','fangen'],['to hide','(sich) verstecken'],['to believe','glauben']],
 a:[['always','immer'],['never','nie'],['often','oft'],['sometimes','manchmal'],['yesterday','gestern'],['tomorrow','morgen'],['beautiful','schön'],['expensive','teuer'],['cheap','billig'],['angry','wütend'],['tired','müde'],['hungry','hungrig'],['dangerous','gefährlich'],['important','wichtig'],['difficult','schwierig'],['quiet','leise, ruhig'],['loud','laut'],['brave','mutig'],['lazy','faul'],['funny','lustig']]};
const IRR=[['go','went','gone'],['see','saw','seen'],['eat','ate','eaten'],['take','took','taken'],['write','wrote','written'],['buy','bought','bought'],['think','thought','thought'],['catch','caught','caught'],['bring','brought','brought'],['run','ran','run'],['swim','swam','swum'],['drink','drank','drunk'],['sing','sang','sung'],['begin','began','begun'],['come','came','come'],['give','gave','given'],['find','found','found'],['fly','flew','flown'],['know','knew','known'],['speak','spoke','spoken'],['break','broke','broken'],['choose','chose','chosen'],['drive','drove','driven'],['ride','rode','ridden'],['sleep','slept','slept'],['leave','left','left'],['feel','felt','felt'],['teach','taught','taught'],['tell','told','told'],['sell','sold','sold'],['make','made','made'],['do','did','done'],['forget','forgot','forgotten'],['wear','wore','worn'],['win','won','won'],['lose','lost','lost'],['meet','met','met'],['pay','paid','paid'],['say','said','said'],['sit','sat','sat'],['stand','stood','stood'],['grow','grew','grown'],['throw','threw','thrown'],['hide','hid','hidden'],['fall','fell','fallen']];
function irr(){const v=pick(IRR),pp=Math.random()<.5,r=pp?v[2]:v[1],other=IRR.filter(x=>x!==v).map(x=>pp?x[2]:x[1]);
  const wrong=[pp?v[1]:v[2],v[0]+'ed',v[0]+(v[0].endsWith('e')?'d':'ed'),v[0]+'s',...shuf(other).slice(0,4)].filter(w=>w!==r);
  return mk(`${pp?'Past participle':'Simple past'} von „${v[0]}“`,r,wrong)}
function english(d){if(d==='l')return vocab(EN,true);if(d==='m')return vocab(EN,Math.random()<.4);return Math.random()<.55?irr():vocab(EN,false)}
/* ---------- Quiz-Spielmaschine ---------- */
const QCSS=`.qz{width:min(100%,720px);display:flex;flex-direction:column;gap:14px}
.qtop{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.qst{background:var(--panel);border-radius:14px;padding:6px 14px;box-shadow:inset 0 0 0 1px var(--line);min-width:84px}
.qst small{display:block;color:var(--soft);font-size:13px}.qst b{font:400 24px "Lilita One",Nunito}
.qtop .sp{flex:1}.qtop canvas{width:64px;height:64px}
.qbar{height:12px;border-radius:9px;background:rgba(255,255,255,.1);overflow:hidden}.qbar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,var(--mint),var(--gold));border-radius:9px;transition:width .25s linear}
.qbar.low i{background:linear-gradient(90deg,#ff5f7e,#ff9548)}
.qcard{position:relative;background:linear-gradient(180deg,#2c1d62,#1e1446);border-radius:26px;padding:clamp(20px,4vw,34px);text-align:center;box-shadow:var(--sh),inset 0 0 0 1px var(--line);min-height:150px;display:grid;place-items:center}
.qcard .k{position:absolute;top:12px;left:16px;color:var(--soft);font-size:13px}
.qcard .q{font:400 clamp(28px,6vw,48px)/1.15 "Lilita One",Nunito;overflow-wrap:anywhere}
.qcard .cb{position:absolute;top:10px;right:14px;font:400 22px "Lilita One";color:var(--gold)}
.qcard .cb.hot{animation:bump .4s}
.qa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.qa button{min-height:72px;border-radius:18px;background:var(--panel);color:var(--ink);font-size:clamp(17px,3.6vw,22px);font-weight:900;box-shadow:0 5px 0 #120a2a,inset 0 0 0 1px var(--line);padding:8px 12px;line-height:1.2;text-wrap:balance}
.qa button:active{transform:translateY(3px);box-shadow:0 2px 0 #120a2a}
.qa button .n{color:var(--soft);font-size:13px;margin-inline-end:6px}
.qa button.ok{background:#1f9c86;box-shadow:0 5px 0 #0c5c4f}.qa button.no{background:#c23a55;box-shadow:0 5px 0 #6e1426;animation:pshake .35s}
.qstart{text-align:center;padding:10px}
.qstart p{color:var(--soft);max-width:52ch;margin:8px auto 16px}
.qrev{background:var(--panel);border-radius:18px;padding:14px 18px;box-shadow:inset 0 0 0 1px var(--line)}
.qrev h3{font-size:20px;margin-bottom:6px}.qrev li{color:var(--soft)}.qrev b{color:var(--ink)}
@keyframes pshake{25%{translate:-5px}75%{translate:5px}}
@media(max-width:520px){.qa{grid-template-columns:1fr}.qa button{min-height:60px}}`;
{const st=document.createElement('style');st.id='qcss';st.textContent=QCSS;document.head.appendChild(st)}
function quiz(cfg){return function(box,api){
  let dif=SH.getDiff(cfg.id);SH.diffBar(box,cfg.id,d=>{dif=d;intro()});
  box.insertAdjacentHTML('beforeend',`<div class="qz"><div class="qtop"><canvas width="128" height="128" id="qk"></canvas><div class="qst"><small>Punkte</small><b id="qp">0</b></div><div class="qst"><small>Richtig</small><b id="qr">0</b></div><span class="sp"></span><div class="qst"><small>Zeit</small><b id="qt">0</b></div></div><div class="qbar" id="qb"><i></i></div><div id="qm"></div></div>`);
  const q=id=>box.querySelector('#'+id),kc=q('qk').getContext('2d');
  let state='intro',cur,score,right,combo,best,time,total,tm=0,raf=0,mood=0,miss=[],lock=false,gone=false;
  const TT={l:90,m:60,s:45};
  function face(){if(gone)return;const t=performance.now()/1000;kc.clearRect(0,0,128,128);SH.hero(kc,64,70+Math.sin(t*3)*3,40,SH.skin(),{t,sad:mood<0,blink:(t%3.5)<.12});raf=requestAnimationFrame(face)}
  function intro(){clearInterval(tm);state='intro';score=0;right=0;combo=1;time=TT[dif];total=time;stat();
    q('qm').innerHTML=`<div class="qcard"><div class="qstart"><h3 style="font-size:34px;color:${cfg.color}">${cfg.name}</h3><p>${cfg.intro[dif]}</p><p>Du hast ${TT[dif]} Sekunden. Jede richtige Antwort erhöht deine Combo bis ×5.${dif==='l'?'':' Ein Fehler kostet 3 Sekunden.'} Mit den Tasten <kbd>1</kbd> bis <kbd>4</kbd> geht es auch.</p><button class="play" id="qgo">Los geht’s!</button></div></div>`;
    q('qgo').onclick=()=>{SH.click();start()};q('qgo').focus({preventScroll:true})}
  function start(){state='play';miss=[];score=0;right=0;combo=1;time=TT[dif];stat();next();clearInterval(tm);const t0=Date.now();let lastT=t0;tm=setInterval(()=>{const now=Date.now();time-=(now-lastT)/1000;lastT=now;if(time<=0){time=0;end()}stat()},200)}
  function next(){cur=cfg.gen(dif);lock=false;
    q('qm').innerHTML=`<div class="qcard"><span class="k">${cfg.kind(cur,dif)}</span><span class="cb" id="qc">×${combo}</span><div class="q">${SH.esc(cur.q)}</div></div><div class="qa">${cur.opts.map((o,i)=>`<button data-i="${i}"><span class="n">${i+1}</span>${SH.esc(o)}</button>`).join('')}</div>`}
  function answer(i){if(state!=='play'||lock)return;lock=true;const bs=q('qm').querySelectorAll('.qa button');
    if(i===cur.ok){right++;score+=10*combo;combo=Math.min(5,combo+1);mood=1;bs[i].classList.add('ok');SH.tone(660+combo*80,.09,'triangle',.1,990+combo*80);stat();setTimeout(()=>state==='play'&&next(),320)}
    else{combo=1;mood=-1;if(dif!=='l')time=Math.max(0,time-3);bs[i].classList.add('no');bs[cur.ok].classList.add('ok');SH.tone(220,.2,'sawtooth',.08,140);miss.push([cur.q,cur.right]);stat();setTimeout(()=>{mood=0;state==='play'&&next()},1100)}}
  function stat(){q('qp').textContent=score;q('qr').textContent=right;q('qt').textContent=Math.ceil(time)+' s';const b=q('qb');b.firstChild.style.width=(time/TT[dif]*100)+'%';b.classList.toggle('low',time<10);const c=q('qc');if(c){c.textContent='×'+combo;c.classList.remove('hot');void c.offsetWidth;c.classList.add('hot')}}
  function end(){if(state!=='play')return;state='end';clearInterval(tm);SH.jingle();
    const rev=miss.length?`<div class="qrev"><h3>Das üben wir nochmal</h3><ul>${miss.slice(0,8).map(m=>`<li>${SH.esc(m[0])} → <b>${SH.esc(m[1])}</b></li>`).join('')}</ul></div>`:`<div class="qrev"><h3>Kein einziger Fehler. Wahnsinn!</h3></div>`;
    q('qm').innerHTML=`<div class="qcard"><div class="qstart"><h3 style="font-size:34px;color:var(--gold)">Zeit ist um!</h3><p>${right} richtig, ${miss.length} falsch</p><button class="play" id="qgo">Nochmal</button></div></div>${rev}`;
    q('qgo').onclick=()=>{SH.click();start()};
    api.finish({board:SH.bid(cfg.id,dif),boardName:cfg.name+' · '+SH.dname(dif),score,label:score+' Punkte · '+right+' richtig',headline:right>=20?'Superhirn!':right>=10?'Stark gelernt!':'Gut gemacht!',funken:right},()=>start())}
  q('qm').addEventListener('click',e=>{const b=e.target.closest('.qa button');if(b)answer(+b.dataset.i)});
  intro();face();
  return{key(e,down){if(!down)return;const n=['Digit1','Digit2','Digit3','Digit4','Numpad1','Numpad2','Numpad3','Numpad4'].indexOf(e.code);if(n>=0&&state==='play'){e.preventDefault();answer(n%4)}},
    pause(){},stop(){gone=true;clearInterval(tm);cancelAnimationFrame(raf)}};
}}
SH.quiz=quiz;SH.mkq=mk;SH.shuf=shuf;
const SCH=[
 {id:'rechnen',name:'Rechenrakete',color:'#ffd23f',gen:math,kind:()=>'Rechne im Kopf',
  desc:'Kopfrechnen gegen die Zeit: Plus, Minus, Mal, negative Zahlen, Prozent, Brüche und Gleichungen.',
  intro:{l:'Leicht: Plus, Minus, Einmaleins und Teilen.',m:'Mittel: negative Zahlen, Prozent, größere Malaufgaben und einfache Gleichungen.',s:'Schwer: Punkt vor Strich, Brüche, Quadratzahlen, schwierigere Prozente und Gleichungen.'},
  art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#2a1557"/><g font-family="Lilita One,Nunito" fill="#ffd23f" opacity=".9"><text x="30" y="60" font-size="40">7·8</text><text x="200" y="70" font-size="34">½+¼</text><text x="40" y="150" font-size="32">25 %</text><text x="210" y="150" font-size="36">−3</text></g><path d="M160 40c22 18 26 52 10 82h-20c-16-30-12-64 10-82z" fill="#efe6ff"/><circle cx="160" cy="80" r="9" fill="#5aa8ff"/><path d="M150 122l-14 18 18-6zM170 122l14 18-18-6z" fill="#ff5f7e"/><path d="M152 124h16l-8 24z" fill="#ff9548"/></svg>`},
 {id:'latein',name:'Latein-Tempel',color:'#ff9548',gen:latin,kind:c=>/^(ich|du|er|wir|ihr|sie) /.test(c.right)?'Welche Form ist das?':'Übersetze',
  desc:'Vokabeln und Verbformen aus dem Grundwortschatz. Annahme: 1. und 2. Lernjahr, passend zu den meisten Lateinbüchern.',
  intro:{l:'Leicht: Lateinische Vokabeln ins Deutsche.',m:'Mittel: Vokabeln in beide Richtungen.',s:'Schwer: Verbformen im Präsens (zum Beispiel „vocatis“) und Deutsch → Latein.'},
  art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#3a1d4f"/><path d="M80 60h160l-80-34z" fill="#ffd27a"/><rect x="80" y="60" width="160" height="10" fill="#ffd27a"/><g fill="#efe6ff">${[0,1,2,3,4].map(i=>`<rect x="${92+i*30}" y="74" width="14" height="70"/>`).join('')}</g><rect x="72" y="144" width="176" height="12" fill="#ffd27a"/><text x="160" y="52" text-anchor="middle" font-family="Lilita One,Nunito" font-size="13" fill="#3a1d4f">SALVE</text></svg>`},
 {id:'englisch',name:'English Express',color:'#5aa8ff',gen:english,kind:(c,d)=>/von „/.test(c.q)?'Irregular verbs':'Übersetze',
  desc:'Vokabeln der 7. Klasse und unregelmäßige Verben mit Simple Past und Past Participle.',
  intro:{l:'Leicht: Englische Vokabeln ins Deutsche.',m:'Mittel: Vokabeln in beide Richtungen.',s:'Schwer: Unregelmäßige Verben (Simple Past und Past Participle) und Deutsch → Englisch.'},
  art:`<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#16305e"/><rect x="40" y="70" width="240" height="62" rx="16" fill="#ff5f7e"/><rect x="56" y="82" width="40" height="26" rx="6" fill="#cfe8ff"/><rect x="108" y="82" width="40" height="26" rx="6" fill="#cfe8ff"/><rect x="160" y="82" width="40" height="26" rx="6" fill="#cfe8ff"/><rect x="212" y="82" width="52" height="26" rx="6" fill="#cfe8ff"/><circle cx="80" cy="136" r="12" fill="#1b1233"/><circle cx="240" cy="136" r="12" fill="#1b1233"/><rect x="20" y="148" width="280" height="6" fill="#ffd23f"/><text x="160" y="52" text-anchor="middle" font-family="Lilita One,Nunito" font-size="30" fill="#fff">Hello!</text></svg>`}];
for(const c of SCH)SH.add({id:c.id,name:c.name,color:c.color,school:true,hub:'uebungen',tag:'Schule',desc:c.desc,
  help:'Tippe auf die richtige Antwort oder drück <kbd>1</kbd> bis <kbd>4</kbd>. Richtige Antworten hintereinander erhöhen die Combo bis ×5. Am Ende siehst du, was du noch üben solltest.',
  boards:[{id:c.id,name:c.name}],art:c.art,mount:quiz(c)});
}
