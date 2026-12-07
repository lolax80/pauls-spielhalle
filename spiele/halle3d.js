/* 3D-Spielhalle: ein Kreis aus Spielautomaten, drehbar per Wischen, Antippen startet das Spiel */
SH.halle=(()=>{
  let loading=null,st=null;
  function webgl(){try{const c=document.createElement('canvas');return!!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}
  function load(){if(window.THREE)return Promise.resolve();if(loading)return loading;
    loading=new Promise((res,rej)=>{const s=document.createElement('script');s.src='lib/three.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s);setTimeout(()=>rej('zeit'),12000)});return loading}
  const svgUrl=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" '));
  function glowTex(T,col){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
  function build(el){
    const T=THREE,cv=el.querySelector('canvas'),games=SH.games.filter(g=>!g.school),n=games.length,R0=4.6,step=Math.PI*2/n;
    const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
    R.setPixelRatio(Math.min(2,window.devicePixelRatio||1));if('outputEncoding'in R)R.outputEncoding=T.sRGBEncoding;
    const S=new T.Scene();S.background=new T.Color('#140b2e');S.fog=new T.Fog('#140b2e',11,28);
    const cam=new T.PerspectiveCamera(38,1,.1,100);
    S.add(new T.HemisphereLight(0x9a86ff,0x2a1040,1.1));
    const l1=new T.PointLight(0xff9a5a,1.4,30);l1.position.set(5,6,7);S.add(l1);
    const l2=new T.PointLight(0x3fe0c5,1,30);l2.position.set(-6,4,3);S.add(l2);
    /* Boden mit Leuchtraster */
    const fc=document.createElement('canvas');fc.width=fc.height=256;const fx=fc.getContext('2d');fx.fillStyle='#1d1242';fx.fillRect(0,0,256,256);fx.strokeStyle='#7b4fd6';fx.globalAlpha=.55;fx.lineWidth=3;fx.strokeRect(0,0,256,256);
    const ft=new T.CanvasTexture(fc);ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(24,24);ft.anisotropy=4;
    const floor=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({map:ft,roughness:.55,metalness:.35}));floor.rotation.x=-Math.PI/2;S.add(floor);
    const pool=new T.Mesh(new T.CircleGeometry(8,48),new T.MeshBasicMaterial({map:glowTex(T,'rgba(255,122,47,.45)'),transparent:true,depthWrite:false}));pool.rotation.x=-Math.PI/2;pool.position.y=.01;S.add(pool);
    /* Sterne */
    const sp=[];for(let i=0;i<500;i++){const a=Math.random()*Math.PI*2,e=Math.random()*1.2+.15,r=30;sp.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}
    const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));S.add(new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.12,fog:false,transparent:true,opacity:.8})));
    /* Automaten */
    const ring=new T.Group();S.add(ring);const cabs=[];
    games.forEach((g,i)=>{
      const grp=new T.Group(),col=new T.Color(g.color),dark=col.clone().multiplyScalar(.22);
      const mat=new T.MeshStandardMaterial({color:dark,roughness:.45,metalness:.4}),neon=new T.MeshBasicMaterial({color:col});
      const add=(geo,m,x,y,z,rx=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.x=rx;grp.add(o);return o};
      add(new T.BoxGeometry(1.6,2.7,1.1),mat,0,1.35,0);
      add(new T.BoxGeometry(1.44,.9,.06),new T.MeshStandardMaterial({color:0x07030f,roughness:.3}),0,1.92,.56,-.1);
      const sc=document.createElement('canvas');sc.width=640;sc.height=360;const sx=sc.getContext('2d');sx.fillStyle=g.color;sx.fillRect(0,0,640,360);
      const stex=new T.CanvasTexture(sc);if('encoding'in stex)stex.encoding=T.sRGBEncoding;
      const img=new Image();img.onload=()=>{sx.drawImage(img,0,0,640,360);sx.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<360;y+=4)sx.fillRect(0,y,640,2);stex.needsUpdate=true};img.src=svgUrl(g.art);
      add(new T.PlaneGeometry(1.3,.73),new T.MeshBasicMaterial({map:stex}),0,1.92,.595,-.1);
      add(new T.BoxGeometry(1.6,.46,.5),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.35,roughness:.4}),0,2.93,.32);
      const mc=document.createElement('canvas');mc.width=512;mc.height=140;const mx=mc.getContext('2d');
      const drawName=()=>{const gr=mx.createLinearGradient(0,0,0,140);gr.addColorStop(0,'#2a1557');gr.addColorStop(1,'#120826');mx.fillStyle=gr;mx.fillRect(0,0,512,140);mx.fillStyle=g.color;mx.fillRect(0,128,512,12);
        mx.font='400 64px "Lilita One", Nunito, sans-serif';mx.textAlign='center';mx.textBaseline='middle';const w=mx.measureText(g.name).width;if(w>470){mx.font=`400 ${Math.floor(64*470/w)}px "Lilita One", Nunito, sans-serif`}
        mx.shadowColor=g.color;mx.shadowBlur=24;mx.fillStyle='#fff';mx.fillText(g.name,256,66);mtex.needsUpdate=true};
      const mtex=new T.CanvasTexture(mc);if('encoding'in mtex)mtex.encoding=T.sRGBEncoding;drawName();(document.fonts?document.fonts.ready:Promise.resolve()).then(drawName);
      add(new T.PlaneGeometry(1.5,.41),new T.MeshBasicMaterial({map:mtex}),0,2.93,.575);
      add(new T.BoxGeometry(1.6,.16,.7),mat,0,1.12,.75,.32);
      const bm=new T.MeshStandardMaterial({color:0xff5f7e,emissive:0xff5f7e,emissiveIntensity:.4}),bm2=new T.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:.4});
      add(new T.CylinderGeometry(.07,.07,.06,16),bm,.25,1.24,.78,.32);add(new T.CylinderGeometry(.07,.07,.06,16),bm2,.48,1.2,.86,.32);
      add(new T.CylinderGeometry(.025,.025,.22,8),new T.MeshStandardMaterial({color:0x222222}),-.35,1.3,.78,.32);add(new T.SphereGeometry(.08,16,12),bm,-.35,1.42,.74);
      const sL=add(new T.BoxGeometry(.05,2.7,.05),neon,-.81,1.35,.56),sR=add(new T.BoxGeometry(.05,2.7,.05),neon,.81,1.35,.56);
      const gl=new T.Mesh(new T.PlaneGeometry(2.6,2),new T.MeshBasicMaterial({map:glowTex(T,g.color),transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));gl.rotation.x=-Math.PI/2;gl.position.set(0,.02,1.1);grp.add(gl);
      const a=i*step;grp.position.set(Math.sin(a)*R0,0,Math.cos(a)*R0);grp.rotation.y=a;grp.userData.i=i;ring.add(grp);cabs.push({grp,gl,neon})});
    /* Kometi schwebt über dem gewählten Automaten */
    const kom=new T.Group();S.add(kom);
    const kmat=new T.MeshStandardMaterial({roughness:.35,metalness:.1});kom.add(new T.Mesh(new T.SphereGeometry(.36,32,24),kmat));
    const white=new T.MeshBasicMaterial({color:0xffffff}),blk=new T.MeshBasicMaterial({color:0x2a1250});
    for(const x of[-.11,.13]){const e=new T.Mesh(new T.SphereGeometry(.1,16,12),white);e.position.set(x,.08,.29);e.scale.set(1,1.3,.6);kom.add(e);const p=new T.Mesh(new T.SphereGeometry(.05,12,8),blk);p.position.set(x+.01,.07,.35);kom.add(p)}
    const ktl=new T.Mesh(new T.ConeGeometry(.2,.9,16),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.7}));ktl.rotation.z=Math.PI/2;ktl.position.set(-.7,0,0);kom.add(ktl);
    function skin(){const sk=SH.skin(),c=SH.skinCols(sk,0);kmat.color.set(c[1]);kmat.emissive.set(c[2]);kmat.emissiveIntensity=.25;ktl.material.color.set(SH.trailCol(sk,0,0))}
    /* Steuerung */
    let theta=0,target=0,sel=0,drag=null,raf=0,last=0,on=false;const ray=new T.Raycaster(),v2=new T.Vector2();
    const info=el.querySelector('.h3i');
    function showInfo(){const g=games[sel],t=SH.board(g.boards[0].id)[0];
      info.style.setProperty('--c',g.color);
      info.innerHTML=`<h2>${g.name}</h2><p>${g.desc}</p><div class="h3r">${t?`Rekord: <b>${SH.esc(t.n)}</b> · ${SH.esc(t.l)}`:'Noch kein Rekord'}</div><a class="btn play" href="#${g.id}">Spielen</a>`}
    function select(i){i=((i%n)+n)%n;const base=-i*step,k=Math.round((theta-base)/(Math.PI*2));target=base+k*Math.PI*2;if(i!==sel){sel=i;SH.tone(520+i*40,.07,'triangle',.06,780+i*40);showInfo()}}
    function nearest(){return Math.round(-theta/step)}
    el.querySelector('.h3l').onclick=()=>select(sel-1);el.querySelector('.h3n').onclick=()=>select(sel+1);
    cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,t:theta,moved:false};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
    cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>8)drag.moved=true;if(drag.moved){theta=drag.t+dx/Math.max(300,cv.clientWidth)*3.2;target=theta}});
    cv.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;
      if(d.moved){select(nearest());return}
      const r=cv.getBoundingClientRect();v2.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(v2,cam);
      const hit=ray.intersectObjects(ring.children,true)[0];if(!hit)return;let o=hit.object;while(o&&o.userData.i===undefined)o=o.parent;if(!o)return;
      if(o.userData.i===sel){SH.click();location.hash=games[sel].id}else select(o.userData.i)});
    cv.addEventListener('pointercancel',()=>{if(drag){drag=null;select(nearest())}});
    el.addEventListener('keydown',e=>{if(e.code==='ArrowLeft'){e.preventDefault();select(sel-1)}else if(e.code==='ArrowRight'){e.preventDefault();select(sel+1)}else if(e.code==='Enter'&&e.target===el){location.hash=games[sel].id}});
    function fit(){const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const far=w/h<1?14.5:w/h<1.4?12:10.5;cam.position.set(0,2.5,far);cam.lookAt(0,1.55,0);cam.updateProjectionMatrix()}
    const ro=new ResizeObserver(fit);ro.observe(el);
    function frame(now){if(!on)return;try{const dt=Math.min(.05,(now-last)/1000||0),t=now/1000;last=now;
      if(!drag)theta+=(target-theta)*Math.min(1,dt*7);ring.rotation.y=theta;
      cabs.forEach((c,i)=>{const isSel=i===sel,s=c.grp.scale.x+((isSel?1.06:.94)-c.grp.scale.x)*Math.min(1,dt*8);c.grp.scale.setScalar(s);c.gl.material.opacity=isSel?.75+.15*Math.sin(t*3):.3});
      kom.position.set(Math.sin(t*.9)*.25,3.62+Math.sin(t*2.2)*.12,R0+.35);kom.rotation.y=Math.sin(t*.8)*.35;kom.rotation.z=Math.sin(t*1.7)*.08;
      const sk=SH.skin();if(sk.rainbow){const c=SH.skinCols(sk,t);kmat.color.set(c[1]);ktl.material.color.set(SH.trailCol(sk,t,0))}
      ktl.scale.set(1,1+Math.sin(t*12)*.08,1);
      l1.intensity=1.3+Math.sin(t*1.3)*.15;
      R.render(S,cam)}catch(err){on=false;el.classList.remove('on');return}raf=requestAnimationFrame(frame)}
    st={el,start(){skin();showInfo();if(on)return;on=true;fit();last=performance.now();raf=requestAnimationFrame(frame)},stop(){on=false;cancelAnimationFrame(raf)}};
    el.classList.add('on');st.start();
  }
  return{
    mount(el){if(!el)return;if(st&&st.el===el){el.classList.add('on');st.start();return}if(!webgl())return;
      load().then(()=>{if(!st)try{build(el)}catch(e){el.classList.remove('on')}else st.start()}).catch(()=>{})},
    unmount(){if(st)st.stop()}};
})();
