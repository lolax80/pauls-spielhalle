/* Lernfoto senden: Fotos aufnehmen oder auswählen und über das Teilen-Menü weitergeben */
{
SH.add({id:'lernfoto',name:'Lernfoto senden',color:'#3fe0c5',parent:true,
 desc:'Foto von der Checkliste oder aus dem Heft machen und weiterschicken. Daraus entsteht ein neues Lernpaket für den Prüfungstrainer.',
 help:'Mach ein Foto oder wähle Bilder aus. Trage das Fach und das Datum der Arbeit ein und tippe auf „Senden“. Dann öffnet sich das Teilen-Menü deines Geräts. Die Bilder gehen nicht ins Internet, bis du selbst einen Empfänger wählst.',
 boards:[],
 art:'<svg viewBox="0 0 320 180"><rect width="320" height="180" fill="#123a4a"/><rect x="92" y="48" width="136" height="92" rx="16" fill="#3fe0c5"/><circle cx="160" cy="94" r="28" fill="#123a4a"/><circle cx="160" cy="94" r="18" fill="#9ff3e6"/><rect x="132" y="36" width="40" height="16" rx="6" fill="#3fe0c5"/><circle cx="212" cy="64" r="5" fill="#ffd23f"/></svg>',
 mount(box){
  if(!document.getElementById('lfcss')){const st=document.createElement('style');st.id='lfcss';st.textContent=`
.lf{width:100%;max-width:680px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
.lf .card{background:var(--panel);border-radius:18px;padding:16px;box-shadow:inset 0 0 0 1px var(--line);display:flex;flex-direction:column;gap:12px}
.lf h3{font:400 22px "Lilita One",Nunito;margin:0}.lf p{margin:0;color:var(--soft);line-height:1.45}
.lf .row{display:flex;gap:10px;flex-wrap:wrap}.lf .row>*{flex:1;min-width:150px}
.lf label{display:flex;flex-direction:column;gap:6px;font-weight:700;font-size:15px}
.lf input,.lf select,.lf textarea{font:inherit;font-size:16px;color:var(--ink,#fff);background:rgba(255,255,255,.08);border:0;border-radius:12px;padding:12px;box-shadow:inset 0 0 0 1px var(--line)}
.lf select option{color:#000}
.lf textarea{min-height:70px;resize:vertical}
.lf .btn{min-height:52px}
.lf .th{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.lf .th figure{position:relative;margin:0;border-radius:12px;overflow:hidden;aspect-ratio:3/4;background:#0006}
.lf .th img{width:100%;height:100%;object-fit:cover;display:block}
.lf .th button{position:absolute;top:4px;right:4px;width:34px;height:34px;min-height:0;border-radius:50%;padding:0;font-size:18px;line-height:1}
.lf .msg{font-weight:700;color:var(--mint)}
.lf [hidden]{display:none!important}`;document.head.appendChild(st)}
  const subj=['Mathe','Englisch','Latein','Deutsch','Physik','Biologie','Geschichte','Erdkunde','Anderes'];
  box.insertAdjacentHTML('beforeend',`<div class="lf">
<div class="card"><h3>1. Fotos machen oder auswählen</h3>
<p>Fotografiere die Checkliste oder die Seiten, die für die Arbeit wichtig sind. Du kannst mehrere Bilder nehmen.</p>
<div class="row"><button class="btn" id="lfcam">📷 Foto aufnehmen</button><button class="ghost btn" id="lfpick">🖼️ Bilder auswählen</button></div>
<input type="file" id="lfi1" accept="image/*" capture="environment" hidden>
<input type="file" id="lfi2" accept="image/*" multiple hidden>
<div class="th" id="lfth"></div><p id="lfn">Noch keine Bilder.</p></div>
<div class="card"><h3>2. Angaben</h3>
<div class="row"><label>Fach<select id="lff">${subj.map(s=>`<option>${s}</option>`).join('')}</select></label><label>Datum der Arbeit<input type="date" id="lfd"></label></div>
<label>Hinweis (freiwillig)<textarea id="lft" placeholder="Zum Beispiel: Kapitel 3, besonders Textaufgaben"></textarea></label></div>
<div class="card"><h3>3. Senden</h3>
<p>Dein Gerät öffnet das Teilen-Menü. Wähle dort zum Beispiel einen Drive-Ordner oder eine E-Mail an dich selbst. Die Bilder werden erst weitergegeben, wenn du dort einen Empfänger wählst.</p>
<button class="btn" id="lfgo" disabled>Senden</button><div class="msg" id="lfm" role="status"></div></div></div>`);
  const q=id=>box.querySelector('#'+id);let imgs=[],gone=false;
  const pad=n=>String(n).padStart(2,'0');
  const d=new Date();q('lfd').value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  function small(file){return new Promise(res=>{const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
      c.toBlob(b=>res(b?{blob:b,url:URL.createObjectURL(b)}:null),'image/jpeg',.85)};
    im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
  async function add(files){q('lfm').textContent='';for(const f of files){const r=await small(f);if(gone)return;if(r)imgs.push(r);else q('lfm').textContent='Ein Bild konnte nicht gelesen werden.'}draw()}
  function draw(){q('lfth').innerHTML=imgs.map((m,i)=>`<figure><img src="${m.url}" alt="Foto ${i+1}"><button class="ghost" data-i="${i}" aria-label="Foto ${i+1} entfernen">×</button></figure>`).join('');
    q('lfn').textContent=imgs.length?imgs.length+(imgs.length===1?' Bild':' Bilder')+' bereit.':'Noch keine Bilder.';q('lfgo').disabled=!imgs.length}
  q('lfcam').onclick=()=>q('lfi1').click();q('lfpick').onclick=()=>q('lfi2').click();
  for(const id of['lfi1','lfi2'])q(id).addEventListener('change',e=>{const f=[...e.target.files];e.target.value='';add(f)});
  q('lfth').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=imgs.splice(+b.dataset.i,1)[0];URL.revokeObjectURL(m.url);draw()});
  q('lfgo').onclick=async()=>{const fach=q('lff').value,dat=q('lfd').value||'ohne-datum',hint=q('lft').value.trim();
    const base='lernfoto-'+fach.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+dat;
    const files=imgs.map((m,i)=>new File([m.blob],base+'-'+(i+1)+'.jpg',{type:'image/jpeg'}));
    const text='Lernfoto für Pauls Spielhalle\nFach: '+fach+'\nArbeit am: '+dat+(hint?'\nHinweis: '+hint:'');
    try{
      if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:'Lernfoto '+fach,text});q('lfm').textContent='Geteilt. Danach baut Claude daraus das Lernpaket.';return}
    }catch(e){if(e&&e.name==='AbortError'){q('lfm').textContent='Abgebrochen.';return}}
    const info=new Blob([text],{type:'text/plain'});const all=[...files,new File([info],base+'-info.txt',{type:'text/plain'})];
    all.forEach((f,i)=>setTimeout(()=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)},i*400));
    q('lfm').textContent='Dein Gerät kann nicht direkt teilen. Die Dateien wurden heruntergeladen. Schicke sie jetzt selbst weiter, zum Beispiel per E-Mail oder in einen Drive-Ordner.'};
  return{stop(){gone=true;imgs.forEach(m=>URL.revokeObjectURL(m.url))}};
 }});
}
