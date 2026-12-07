/* Figuren: eigene Charaktere (Roboter, Drache, Astronaut, Ninja-Katze, Geist, UFO) und neue Skins */
{
const TAU=Math.PI*2;
const rr=(c,x,y,w,h,r)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)};
const lin=(c,x0,y0,x1,y1,s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const rad=(c,x,y,r0,r1,s)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
const eye=(c,x,y,rx,ry,o,lk,pupil)=>{ // weißes Auge mit Pupille, schaut in Richtung lk
  if(o.blink){c.strokeStyle='#2a1250';c.lineWidth=rx*.45;c.lineCap='round';c.beginPath();c.moveTo(x-rx*.8,y);c.lineTo(x+rx*.8,y);c.stroke();return}
  c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  c.fillStyle='#2a1250';const px=x+lk[0]*rx*.35,py=y+lk[1]*ry*.3;
  if(pupil==='slit'){c.beginPath();c.ellipse(px+rx*.1,py,rx*.28,ry*.85,0,0,TAU);c.fill()}
  else{c.beginPath();c.arc(px+rx*.15,py+ry*.1,rx*.55,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(px+rx*.3,py-ry*.15,rx*.17,0,TAU);c.fill()}};
const CH={
 robot(c,r,sk,o,t,[a,b,d],lk){
  const e=sk.e||'#5ad1ff';
  c.strokeStyle='#1c2036';c.lineWidth=r*.1;c.beginPath();c.moveTo(0,-r*.75);c.lineTo(0,-r*1.15);c.stroke();
  c.fillStyle=e;c.shadowColor=e;c.shadowBlur=r*.4;c.beginPath();c.arc(0,-r*1.22,r*.14+Math.sin(t*6)*r*.02,0,TAU);c.fill();c.shadowBlur=0;
  c.fillStyle=d;for(const s of[-1,1]){rr(c,s*r*.98-r*.08,-r*.2,r*.16,r*.4,r*.06);c.fill()}
  rr(c,-r*.92,-r*.8,r*1.84,r*1.6,r*.38);c.fillStyle=lin(c,0,-r*.8,0,r*.8,[a,b,d]);c.fill();c.strokeStyle='#1c2036';c.lineWidth=r*.08;c.stroke();
  c.fillStyle='rgba(255,255,255,.35)';rr(c,-r*.7,-r*.7,r*.7,r*.12,r*.06);c.fill();
  rr(c,-r*.7,-r*.5,r*1.45,r*.62,r*.22);c.fillStyle='#0d1126';c.fill();
  const ex=lk[0]*r*.07,ey=lk[1]*r*.05;c.fillStyle=e;c.shadowColor=e;c.shadowBlur=r*.3;
  if(o.blink){c.fillRect(-r*.4,-r*.2,r*.32,r*.07);c.fillRect(r*.2,-r*.2,r*.32,r*.07)}
  else for(const x of[-.24,.36]){rr(c,r*x-r*.17+ex,-r*.4+ey,r*.34,o.sad?r*.26:r*.34,r*.1);c.fill()}
  c.shadowBlur=0;c.strokeStyle='#1c2036';c.lineWidth=r*.07;c.lineCap='round';
  if(o.sad){c.beginPath();c.moveTo(-r*.3,r*.62);c.quadraticCurveTo(r*.15,r*.35,r*.6,r*.62);c.stroke()}
  else for(let i=0;i<4;i++){c.beginPath();c.moveTo(-r*.35+i*r*.24,r*.36);c.lineTo(-r*.35+i*r*.24,r*.62);c.stroke()}
  c.fillStyle='#1c2036';for(const[x,y]of[[-.78,-.65],[.78,-.65],[-.78,.65],[.78,.65]]){c.beginPath();c.arc(r*x,r*y,r*.06,0,TAU);c.fill()}},
 drache(c,r,sk,o,t,[a,b,d],lk){
  const fl=Math.sin(t*9)*r*.12;
  c.fillStyle=d;c.beginPath();c.moveTo(-r*.3,-r*.3);c.quadraticCurveTo(-r*1.5,-r*1.45+fl,-r*1.35,-r*.35+fl);c.quadraticCurveTo(-r*1.0,-r*.7,-r*.85,-r*.1);c.fill();
  c.beginPath();c.moveTo(-r*.8,r*.25);c.quadraticCurveTo(-r*1.5,r*.4,-r*1.45,r*.95);c.quadraticCurveTo(-r*1.05,r*.7,-r*.55,r*.7);c.fill();
  c.fillStyle=sk.e||d;for(const k of[-2.5,-2.05,-1.6]){const px=Math.cos(k)*r*.95,py=Math.sin(k)*r*.95;c.save();c.translate(px,py);c.rotate(k+Math.PI/2);c.beginPath();c.moveTo(-r*.17,0);c.lineTo(0,-r*.38);c.lineTo(r*.17,0);c.fill();c.restore()}
  c.fillStyle='#f4e6c8';for(const s of[0,1]){c.beginPath();c.moveTo(r*(.15+s*.5),-r*.85);c.lineTo(r*(.3+s*.5),-r*1.35);c.lineTo(r*(.5+s*.5),-r*.82);c.fill()}
  c.fillStyle=rad(c,-r*.35,-r*.35,r*.1,r*1.1,[a,b,d]);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  c.fillStyle='rgba(255,255,255,.3)';c.beginPath();c.ellipse(-r*.42,-r*.5,r*.22,r*.13,-.6,0,TAU);c.fill();
  c.fillStyle=a;c.beginPath();c.ellipse(r*.62,r*.28,r*.5,r*.36,.1,0,TAU);c.fill();
  c.fillStyle='rgba(60,10,10,.7)';for(const x of[.55,.85])c.beginPath(),c.arc(r*x,r*.12,r*.05,0,TAU),c.fill();
  eye(c,r*.2,-r*.28,r*.26,r*.36,o,lk,'slit');eye(c,r*.7,-r*.28,r*.24,r*.33,o,lk,'slit');
  c.strokeStyle='rgba(90,20,20,.85)';c.lineWidth=r*.1;c.lineCap='round';c.beginPath();
  if(o.sad){c.moveTo(r*.4,r*.52);c.quadraticCurveTo(r*.7,r*.38,r*.98,r*.52)}else{c.moveTo(r*.4,r*.46);c.quadraticCurveTo(r*.7,r*.62,r*.98,r*.46)}c.stroke();
  if(!o.sad&&(Math.sin(t*2)>.9)){c.fillStyle='#ffb347';c.beginPath();c.moveTo(r*1.0,r*.4);c.quadraticCurveTo(r*1.4,r*.2,r*1.5,r*.45);c.quadraticCurveTo(r*1.3,r*.55,r*1.0,r*.52);c.fill()}},
 astro(c,r,sk,o,t,[a,b,d],lk){
  c.fillStyle=d;rr(c,-r*1.12,-r*.45,r*.5,r*.9,r*.15);c.fill();
  c.fillStyle=rad(c,-r*.35,-r*.35,r*.1,r*1.1,[a,b,d]);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=r*.07;c.beginPath();c.arc(0,0,r*.97,0,TAU);c.stroke();
  c.fillStyle=lin(c,0,-r*.6,0,r*.6,['#27407d','#0b1236']);c.beginPath();c.ellipse(r*.28,-r*.04,r*.72,r*.58,0,0,TAU);c.fill();
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=r*.06;c.beginPath();c.ellipse(r*.28,-r*.04,r*.72,r*.58,0,0,TAU);c.stroke();
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=r*.07;c.lineCap='round';c.beginPath();c.arc(r*.28,-r*.04,r*.52,Math.PI*1.15,Math.PI*1.5);c.stroke();
  eye(c,r*.08,-r*.1,r*.17,r*.23,o,lk);eye(c,r*.5,-r*.1,r*.16,r*.22,o,lk);
  c.strokeStyle='#fff';c.lineWidth=r*.07;c.beginPath();
  if(o.sad){c.moveTo(r*.15,r*.3);c.quadraticCurveTo(r*.3,r*.2,r*.48,r*.3)}else{c.moveTo(r*.15,r*.2);c.quadraticCurveTo(r*.3,r*.34,r*.48,r*.2)}c.stroke();
  c.fillStyle=sk.e||'#ff5f5f';c.beginPath();c.arc(-r*.45,r*.62,r*.12,0,TAU);c.fill();
  c.strokeStyle='#888';c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*.7,-r*.78);c.lineTo(-r*.85,-r*1.1);c.stroke();c.fillStyle=sk.e||'#ff5f5f';c.beginPath();c.arc(-r*.86,-r*1.15,r*.08,0,TAU);c.fill()},
 ninja(c,r,sk,o,t,[a,b,d],lk){
  const e=sk.e||'#ff3f5e';
  for(const s of[0,1]){c.fillStyle=b;c.beginPath();c.moveTo(r*(-.8+s*1.15),-r*.45);c.lineTo(r*(-.55+s*1.15),-r*1.3);c.lineTo(r*(.0+s*1.15),-r*.8);c.fill();c.fillStyle='#ff9ec4';c.beginPath();c.moveTo(r*(-.6+s*1.15),-r*.6);c.lineTo(r*(-.52+s*1.15),-r*1.05);c.lineTo(r*(-.2+s*1.15),-r*.78);c.fill()}
  c.fillStyle=rad(c,-r*.35,-r*.35,r*.1,r*1.1,[a,b,d]);c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
  c.save();c.rotate(-.06);c.fillStyle=e;c.fillRect(-r*1.0,-r*.62,r*2.0,r*.3);c.restore();
  const w=Math.sin(t*7)*r*.08;c.fillStyle=e;c.beginPath();c.moveTo(-r*.95,-r*.5);c.lineTo(-r*1.45,-r*.7+w);c.lineTo(-r*1.3,-r*.45+w);c.lineTo(-r*1.5,-r*.2-w);c.lineTo(-r*.9,-r*.4);c.fill();
  c.fillStyle='#e8f0ff';c.strokeStyle='#e8f0ff';
  if(o.blink){c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.moveTo(r*.05,-r*.12);c.lineTo(r*.4,-r*.12);c.moveTo(r*.55,-r*.12);c.lineTo(r*.9,-r*.12);c.stroke()}
  else for(const x of[.22,.72]){c.save();c.translate(r*x,-r*.12);c.rotate(x<.5?.25:-.25);c.beginPath();c.ellipse(0,0,r*.24,r*.14,0,0,TAU);c.fill();c.fillStyle='#10131f';c.beginPath();c.ellipse(lk[0]*r*.07,lk[1]*r*.04,r*.07,r*.11,0,0,TAU);c.fill();c.fillStyle='#e8f0ff';c.restore()}
  c.fillStyle='#ff7aa8';c.beginPath();c.moveTo(r*.88,r*.08);c.lineTo(r*1.0,r*.08);c.lineTo(r*.94,r*.18);c.fill();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=r*.035;c.lineCap='round';for(const k of[-1,0,1]){c.beginPath();c.moveTo(r*.85,r*(.22+k*.05));c.lineTo(r*1.3,r*(.2+k*.15));c.stroke()}
  c.strokeStyle='rgba(20,10,30,.85)';c.lineWidth=r*.08;c.beginPath();if(o.sad){c.moveTo(r*.5,r*.55);c.quadraticCurveTo(r*.7,r*.42,r*.9,r*.55)}else{c.moveTo(r*.5,r*.45);c.quadraticCurveTo(r*.7,r*.62,r*.9,r*.45)}c.stroke()},
 geist(c,r,sk,o,t,[a,b,d],lk){
  c.save();c.shadowColor=sk.e||b;c.shadowBlur=r*.55;c.globalAlpha=.94;
  c.fillStyle=rad(c,-r*.3,-r*.4,r*.1,r*1.15,[a,b,d]);c.beginPath();c.arc(0,-r*.1,r*.92,Math.PI,0);
  const n=4,w=r*1.84/n,y0=r*.82;c.lineTo(r*.92,y0);
  for(let i=0;i<n;i++){const x1=r*.92-i*w,x2=x1-w,ph=Math.sin(t*5+i)*r*.08;c.quadraticCurveTo(x1-w*.5,y0+r*.35+ph,x2,y0)}
  c.closePath();c.fill();c.restore();
  c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(-r*.4,-r*.55,r*.22,r*.13,-.6,0,TAU);c.fill();
  const ex=lk[0]*r*.07,ey=lk[1]*r*.07;c.fillStyle='#1a1038';
  if(o.blink){c.strokeStyle='#1a1038';c.lineWidth=r*.1;c.lineCap='round';c.beginPath();c.moveTo(r*.05,-r*.25);c.lineTo(r*.4,-r*.25);c.moveTo(r*.55,-r*.25);c.lineTo(r*.88,-r*.25);c.stroke()}
  else{c.beginPath();c.ellipse(r*.22+ex,-r*.25+ey,r*.15,r*.24,0,0,TAU);c.ellipse(r*.72+ex,-r*.25+ey,r*.14,r*.23,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(r*.27+ex,-r*.33+ey,r*.045,0,TAU);c.arc(r*.77+ex,-r*.33+ey,r*.045,0,TAU);c.fill()}
  c.fillStyle='rgba(255,120,170,.45)';c.beginPath();c.ellipse(r*.05,r*.1,r*.13,r*.08,0,0,TAU);c.ellipse(r*.85,r*.1,r*.13,r*.08,0,0,TAU);c.fill();
  c.fillStyle='#1a1038';c.beginPath();if(o.sad)c.ellipse(r*.47,r*.38,r*.13,r*.08,0,0,TAU);else c.ellipse(r*.47,r*.3,r*.11,r*.15+Math.sin(t*3)*r*.02,0,0,TAU);c.fill()},
 ufo(c,r,sk,o,t,[a,b,d],lk){
  const e=sk.e||'#7be36a';
  c.fillStyle=lin(c,0,-r*.9,0,r*.1,['rgba(210,245,255,.75)','rgba(120,190,255,.45)']);c.beginPath();c.arc(r*.02,-r*.1,r*.68,Math.PI,0);c.closePath();c.fill();
  c.fillStyle=e;c.beginPath();c.ellipse(r*.02,-r*.12,r*.46,r*.5,0,Math.PI,0);c.arc(r*.02,-r*.12,r*.46,0,Math.PI);c.fill();
  c.fillStyle='#10201a';const ex=lk[0]*r*.05,ey=lk[1]*r*.04;
  if(o.blink){c.strokeStyle='#10201a';c.lineWidth=r*.06;c.beginPath();c.moveTo(-r*.28,-r*.22);c.lineTo(-r*.05,-r*.22);c.moveTo(r*.12,-r*.22);c.lineTo(r*.35,-r*.22);c.stroke()}
  else for(const x of[-.17,.24]){c.beginPath();c.ellipse(r*x+ex,-r*.2+ey,r*.11,r*.17,x<0?-.35:.35,0,TAU);c.fill()}
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=r*.06;c.lineCap='round';c.beginPath();c.arc(r*.02,-r*.1,r*.58,Math.PI*1.1,Math.PI*1.4);c.stroke();
  c.fillStyle=lin(c,0,r*.05,0,r*.75,[a,b,d]);c.beginPath();c.ellipse(0,r*.3,r*.98,r*.42,0,0,TAU);c.fill();
  c.strokeStyle=d;c.lineWidth=r*.05;c.stroke();
  for(let i=0;i<5;i++){const x=-r*.66+i*r*.33,on=((t*3|0)+i)%2;c.fillStyle=on?'#fff3a0':'#ffb347';c.beginPath();c.arc(x,r*.36+Math.abs(x)*.04,r*.07,0,TAU);c.fill()}}
};
SH.chars=CH;
const add=(s)=>SH.skins.push(s);
const K='komet';
/* neue Kometen */
add({id:'minze',name:'Minzbrause',ch:K,cn:'Komet',a:'#e6fff4',b:'#3fe0b0',d:'#12806a',tr:['#c6fff0','#3fe0b0'],hat:'blatt',cost:60});
add({id:'beere',name:'Beerenblitz',ch:K,cn:'Komet',a:'#ffd9f5',b:'#c43fd6',d:'#5a1a7a',tr:['#ffb3f0','#c43fd6'],hat:'schleife',cost:100});
/* Figuren */
add({id:'bot1',name:'Blechbot',ch:'robot',cn:'Roboter',a:'#e8eef7',b:'#9aa9c4',d:'#4a5878',e:'#5ad1ff',tr:['#bfe6ff','#5ad1ff'],cost:150});
add({id:'bot2',name:'Neon-Bot',ch:'robot',cn:'Roboter',a:'#d9ffe9',b:'#2fd68a',d:'#126040',e:'#ff4fd8',tr:['#ff9bea','#2fd68a'],cost:260});
add({id:'drache1',name:'Funkendrache',ch:'drache',cn:'Drache',a:'#d6ffb0',b:'#5fcf4a',d:'#1f6a2c',e:'#ffb347',tr:['#ffd23f','#5fcf4a'],cost:180});
add({id:'drache2',name:'Eisdrache',ch:'drache',cn:'Drache',a:'#f0fdff',b:'#6fd4ff',d:'#2a64c8',e:'#e8f8ff',tr:['#ffffff','#6fd4ff'],cost:280});
add({id:'drache3',name:'Regenbogendrache',ch:'drache',cn:'Drache',rainbow:1,a:'#fff',b:'#f0f',d:'#00f',e:'#ffd23f',tr:['#fff','#fff'],cost:800});
add({id:'astro1',name:'Astro Weiß',ch:'astro',cn:'Astronaut',a:'#ffffff',b:'#d4dcf0',d:'#7f8db5',e:'#ff5f5f',tr:['#ffffff','#9db4ff'],cost:140});
add({id:'astro2',name:'Astro Orange',ch:'astro',cn:'Astronaut',a:'#ffe3c2',b:'#ff9a3c',d:'#b44a10',e:'#ffffff',tr:['#ffd9a0','#ff9a3c'],cost:220});
add({id:'ninja1',name:'Schattenkatze',ch:'ninja',cn:'Ninja-Katze',a:'#6a6a86',b:'#2d2d44',d:'#0e0e1c',e:'#ff3f5e',tr:['#8a8ab0','#ff3f5e'],cost:200});
add({id:'ninja2',name:'Feuerkatze',ch:'ninja',cn:'Ninja-Katze',a:'#ffd1a0',b:'#ff8a2f',d:'#9a3a0a',e:'#2a2a50',tr:['#ffd23f','#ff6a2f'],cost:340});
add({id:'geist1',name:'Mini-Geist',ch:'geist',cn:'Geist',a:'#ffffff',b:'#dfe6ff',d:'#9aa6e0',e:'#bcd0ff',tr:['#ffffff','#bcd0ff'],cost:100});
add({id:'geist2',name:'Nachtgeist',ch:'geist',cn:'Geist',a:'#e6c9ff',b:'#9b5fe0',d:'#4a1f8a',e:'#c58bff',tr:['#e6c9ff','#9b5fe0'],cost:260});
add({id:'ufo1',name:'Funken-UFO',ch:'ufo',cn:'UFO',a:'#e0e6f0',b:'#8a96b0',d:'#3a4666',e:'#7be36a',tr:['#b6ffa8','#7be36a'],cost:240});
add({id:'ufo2',name:'Goldschiff',ch:'ufo',cn:'UFO',a:'#fff3c4',b:'#ffcc33',d:'#a86b00',e:'#ff5fa2',tr:['#fff3b0','#ffcc33'],cost:600});
/* Typ und Seltenheit */
for(const s of SH.skins)if(!s.ch){s.ch='komet';s.cn='Komet'}
const order=['komet','robot','drache','astro','ninja','geist','ufo'];
SH.skins.sort((x,y)=>x.cost-y.cost||order.indexOf(x.ch)-order.indexOf(y.ch));
SH.chTypes=[['komet','Kometen'],['robot','Roboter'],['drache','Drachen'],['astro','Astronauten'],['ninja','Ninja-Katzen'],['geist','Geister'],['ufo','UFOs']];
SH.rarity=s=>s.cost<100?{n:'Gewöhnlich',c:'#9bb0d0'}:s.cost<250?{n:'Selten',c:'#5aa8ff'}:s.cost<500?{n:'Episch',c:'#c58bff'}:{n:'Legendär',c:'#ffd23f'};
}
