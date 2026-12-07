/* Übungen: Sammelseite für die Schulspiele */
{
SH.add({id:'uebungen',name:'Übungen',color:'#ffb35c',school:true,tag:'Schule',meta:'Rechnen, Latein, Englisch',go:'Öffnen',
 desc:'Schnelle Übungsspiele mit Combos: Rechenrakete, Latein-Tempel und English Express.',
 help:'Wähle ein Übungsspiel. Je schneller und richtiger du antwortest, desto größer deine Combo.',
 boards:[],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#3a2410"/><g font-family="Lilita One,Nunito" font-weight="400"><text x="52" y="84" font-size="46" fill="#ffd23f">7×8</text><text x="168" y="78" font-size="34" fill="#ff9548">amicus</text><text x="120" y="136" font-size="34" fill="#5aa8ff">to run</text></g></svg>',
 mount(box){
  const esc=SH.esc,gs=SH.games.filter(g=>g.hub==='uebungen');
  box.innerHTML='<div class="grid" id="ugrid">'+gs.map((g,i)=>{const b=g.boards&&g.boards[0],l=b?SH.board(SH.bid(b.id,SH.getDiff(g.id))):[],t=l&&l[0];
    return`<a class="card" href="#${g.id}" style="--c:${g.color};animation-delay:${i*60}ms"><div class="art">${g.art}</div><div class="ct"><h3>${esc(g.name)}</h3><p>${g.desc}</p><div class="meta"><span>${t?'Rekord: <b>'+esc(t.n)+'</b> · '+esc(t.l):'Noch kein Rekord'}</span><span class="go">Spielen</span></div></div></a>`}).join('')+'</div>';
  return{};
 }});
}
