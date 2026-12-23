/* scene.js — chuyển cảnh, hiệu ứng theo nhịp nhạc, mini-game. Dùng chung cho noel.html và sinhnhat.html */
(()=>{
if(window.Scene)return; // chống nạp trùng
const ENV="111122222221111122111122222222222222112222112111222222222222211112222222322222223332223332234333332222233222222344554443433443346667655567777665666543456765655445543334554445556665544455444543454445545566655677764335655665556764346776666544567776556555554466665567777776567643344567777765654334445555555665455555565555556655554444433334565444456555433455554334555433322466445765346544677766666676666666789887777777678887776567534567655788887688764466677665556777666678887778876656887777667775566667788888789988888888766654356545578888877788778999887776665555556666898766898766778876555335666567789987788888888888777764567754567776665555555677787667766555445688998877877767888777666555666666778987657887557788754456666555578988887899887778887666544566764356788767898765667887665356654457889998888876667887777653454443477789888788876788888765555555554579998877787666898888876665556555556655556666667743457765446754222367655544444578644578654577323555543467434545776545776445774222346766665544457764456753236754556555556765322245544555676677666667788876655566666666667766656666677766676778766677766787888888767788887666666677666678877677777654465457876446666544577666777667754444555677667877656887666665566567766667777777765434554445446898878877887766777777787777777777788768875456556777777778777877777778778777766677777887777678777678887888777677777766666676676667777777777777668877787666767887778777777888777777765578866777656788888777887788888877788888987787788778877777787777767887678776678777777778877788887777766787655677788886544555678776776456787667767887777777776777777776668876788887788766666677666777666788755677876566666655678888777778887777766445664356544678777776677777666788777777776678777876666546667666788876788755677777767666666777778887777776667887787666654666777788877789877777788776665423455579998877887788888787777653224566435787666787767777766666666532235788888898777678887776677435655567888887777666776444676444686444446864444322224776678987667765444444445764344567521146521146423555788767777787787555688655788766666666797655666532211221111111111111112222222122222222222111222222222222222222211111122211111111121111111111111222221111111111111111112222222210"; // năng lượng bài hát, mỗi ký tự = 0,1 giây
const css=`
#scCurtain{position:fixed;inset:0;z-index:999;pointer-events:none;display:flex}
#scCurtain i{flex:1;background:linear-gradient(180deg,#2a1156,#0b1633);transform:scaleY(0);transform-origin:top;transition:transform .55s cubic-bezier(.7,0,.2,1)}
#scCurtain.on{pointer-events:auto}#scCurtain.on i{transform:scaleY(1)}
#scCurtain.open i{transform-origin:bottom}
#scCurtain b{position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:#fff;opacity:0;transition:opacity .4s .25s;font:800 clamp(1.8rem,8vw,3.2rem)/1.1 'Baloo 2',system-ui,sans-serif;text-shadow:0 0 30px #ffc857}
#scCurtain b small{display:block;margin-top:.4em;font:500 clamp(.95rem,4vw,1.2rem) 'Be Vietnam Pro',system-ui,sans-serif;color:#ffd6e6}
#scCurtain.on b{opacity:1}
.scCard{position:fixed;z-index:60;left:50%;top:30%;transform:translate(-50%,10px) scale(.92);text-align:center;padding:14px 26px;border-radius:22px;color:#fff;pointer-events:none;
 background:rgba(20,10,50,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.28);box-shadow:0 0 50px rgba(255,200,120,.35);opacity:0;transition:opacity .5s,transform .5s;max-width:88vw}
.scCard.on{opacity:1;transform:translate(-50%,0) scale(1)}
.scCard b{display:block;font:800 clamp(1.4rem,6vw,2.1rem) 'Baloo 2',system-ui,sans-serif;color:#ffe08a}
.scCard span{font-size:.95rem;color:#ffd6e6}
.scSp{position:fixed;z-index:998;pointer-events:none;font-size:14px;animation:scSp .9s ease-out forwards}
@keyframes scSp{to{transform:translate(var(--dx),var(--dy)) scale(.2) rotate(180deg);opacity:0}}
.scEq{position:fixed;left:0;right:0;bottom:0;height:90px;z-index:1;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;gap:4px;opacity:.55}
.scEq i{width:calc(100%/34);max-width:14px;border-radius:6px 6px 0 0;background:linear-gradient(0deg,#ff6fa5,#ffe08a);height:4px;transition:height .09s}
.scGame{position:fixed;inset:0;z-index:70;display:none;flex-direction:column;align-items:center;padding:calc(14px + env(safe-area-inset-top)) 14px 14px;background:radial-gradient(ellipse at 50% 0,rgba(74,29,107,.97),rgba(8,5,26,.98));color:#fff;overflow:hidden;touch-action:manipulation}
.scGame.on{display:flex}
.scGame h3{margin:0;font:800 1.5rem 'Baloo 2',system-ui,sans-serif;color:#ffe08a}
.scGame .hud{display:flex;gap:10px;margin:8px 0;font:700 1rem 'Baloo 2',system-ui,sans-serif}
.scGame .hud span{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:.25em .9em}
.scGame .x{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top));width:40px;height:40px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:18px;cursor:pointer}
.scGame .end{position:absolute;inset:0;display:none;place-items:center;text-align:center;background:rgba(8,5,26,.86);padding:20px}
.scGame .end.on{display:grid}
.scGame .end h3{font-size:2rem}.scGame .end p{margin:.4em 0 1em;color:#ffd6e6}
.scBtn{border:0;cursor:pointer;min-height:46px;padding:.7em 1.4em;border-radius:999px;font:700 1rem 'Baloo 2',system-ui,sans-serif;color:#3a1450;background:linear-gradient(135deg,#ffe9a0,#ffc15e);box-shadow:0 8px 22px rgba(255,200,90,.4);margin:4px}
.scBtn.g{color:#fff;background:rgba(255,255,255,.16);box-shadow:none}
.scField{position:relative;flex:1;width:100%;max-width:520px}
.scBal{position:absolute;bottom:-90px;width:64px;height:78px;border-radius:50% 50% 48% 48%;cursor:pointer;animation:scRise linear forwards;box-shadow:inset -8px -10px 0 rgba(0,0,0,.14),inset 8px 8px 0 rgba(255,255,255,.28)}
.scBal::after{content:"";position:absolute;left:50%;top:100%;width:2px;height:30px;background:rgba(255,255,255,.6)}
@keyframes scRise{to{transform:translateY(calc(-1 * var(--h))) translateX(var(--sw))}}
.scMem{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(92vw,400px);margin-top:10px}
.scCardM{aspect-ratio:1;perspective:600px;cursor:pointer;border:0;background:none;padding:0}
.scCardM div{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
.scCardM.f div{transform:rotateY(180deg)}
.scCardM span{position:absolute;inset:0;display:grid;place-items:center;border-radius:16px;backface-visibility:hidden;-webkit-backface-visibility:hidden;font-size:2.1rem}
.scCardM .a{background:linear-gradient(135deg,#c0473a,#7a2142);border:2px solid #ffc857;font-size:1.5rem}
.scCardM .b{background:#fff7e0;transform:rotateY(180deg)}
.scCardM.ok .b{background:#d9ffe9;box-shadow:0 0 18px #3fbf8f}
@media (prefers-reduced-motion:reduce){.scBal{animation-duration:12s!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const $=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h)e.innerHTML=h;return e};
const R=Math.random,rand=(a,b)=>a+R()*(b-a);

/* ---- tiếng "vút" khi chuyển cảnh (WebAudio, không cần file) ---- */
let ac;function whoosh(up){try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
 o.type='sawtooth';f.type='bandpass';f.Q.value=2;o.frequency.setValueAtTime(up?200:900,t);o.frequency.exponentialRampToValueAtTime(up?1400:150,t+.6);f.frequency.setValueAtTime(up?400:1800,t);f.frequency.exponentialRampToValueAtTime(up?2600:300,t+.6);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.25);g.gain.exponentialRampToValueAtTime(.0001,t+.7);o.connect(f);f.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.75);
 [880,1175,1568].forEach((q,i)=>{const s=ac.createOscillator(),h=ac.createGain();s.type='sine';s.frequency.value=q;h.gain.setValueAtTime(.0001,t+.5+i*.08);h.gain.exponentialRampToValueAtTime(.08,t+.55+i*.08);h.gain.exponentialRampToValueAtTime(.0001,t+1.1+i*.08);s.connect(h);h.connect(ac.destination);s.start(t+.5+i*.08);s.stop(t+1.2+i*.08)});}catch(e){}}

/* ---- rèm chuyển cảnh ---- */
const cur=$('div');cur.id='scCurtain';cur.setAttribute('aria-hidden','true');for(let i=0;i<6;i++){const b=$('i');b.style.transitionDelay=(i%2?i*.04:(5-i)*.04)+'s';cur.appendChild(b)}
const cap=$('b');cur.appendChild(cap);
function mount(){document.body.appendChild(cur)}document.body?mount():addEventListener('DOMContentLoaded',mount);
/* ===== Game 4: Nổ bóng bay = Bắn pháo hoa (canvas FX + bóng SVG) ===== */
const BAL_CSS=`
.scBalG{background:linear-gradient(180deg,#040820 0%,#150f4a 52%,#3a1858 100%)!important}
.scBalG>*{position:relative;z-index:2}
.scBalG>.bsky,.scBalG>.bfx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.scBalG>.bsky{z-index:0}.scBalG>.bfx{z-index:1}
.scBalG>.x{position:absolute;z-index:6}
.scBalG>.end{position:absolute;z-index:5;background:rgba(8,5,26,.5)}
.scBalG .scField{touch-action:manipulation}
.bBal{position:absolute;bottom:-120px;width:70px;height:110px;cursor:pointer;animation:bRise linear forwards;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35));will-change:transform;-webkit-tap-highlight-color:transparent}
.bBal svg{width:100%;height:100%;overflow:visible;animation:bSway 2.2s ease-in-out infinite;transform-origin:50% 0}
.bBal.gold{filter:drop-shadow(0 0 16px rgba(255,214,90,.95))}
@keyframes bRise{to{transform:translate(var(--sw),calc(-1 * var(--h)))}}
@keyframes bSway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.scBalG>.bBanner{position:absolute;left:50%;top:24%;z-index:4;transform:translate(-50%,8px) scale(.9);pointer-events:none;text-align:center;opacity:0;transition:opacity .35s,transform .35s;font:800 clamp(1.3rem,6vw,2rem) 'Baloo 2',system-ui,sans-serif;color:#ffe08a;text-shadow:0 0 24px rgba(255,200,90,.8),0 2px 0 rgba(0,0,0,.4);white-space:nowrap}
.scBalG>.bBanner small{display:block;font:600 .9rem 'Be Vietnam Pro',system-ui,sans-serif;color:#ffd6e6;text-shadow:none}
.scBalG>.bBanner.on{opacity:1;transform:translate(-50%,0) scale(1)}
@media (prefers-reduced-motion:reduce){.bBal svg{animation:none}}
`;
const BAL_COLS=[['#ffd1e6','#ff6fa5','#c2185b'],['#d6f0ff','#6ec6ff','#1565c0'],['#dfffd6','#8be28b','#2e8b3d'],['#ecdcff','#c79bff','#6a2fc0'],['#ffe3cc','#ff9f68','#c4501a'],['#ffd1d1','#ff5a6e','#a8142c']];
const BAL_GOLD=['#fffbe0','#ffd452','#c98a00'];
const FWC=[[255,111,165],[255,200,87],[110,198,255],[139,226,139],[199,155,255],[255,159,104],[255,255,255]];
const hex2rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const pickOf=a=>a[(R()*a.length)|0];
let balUid=0;
/* Bóng bay 3D + pháo hoa 3D (Three.js): vẽ đè lên bóng DOM, chạm vẫn do bóng DOM nhận */
function makeBal3D(f){
 const T=window.THREE;if(!T)return null;
 try{
  const ren=new T.WebGLRenderer({alpha:true,antialias:true}),dpr=Math.min(devicePixelRatio||1,2);ren.setPixelRatio(dpr);
  const cv=ren.domElement;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';f.after(cv);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(40,1,10,6000),sun=new T.DirectionalLight(0xffffff,.9),rim=new T.DirectionalLight(0x88ccff,.7);
  sun.position.set(-1,1.2,1.5);rim.position.set(1.5,-.3,-.5);sc.add(sun,rim,new T.HemisphereLight(0xffffff,0x332255,.65));
  const body=new T.SphereGeometry(1,40,32),a=body.attributes.position;
  for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<0){const k=1-.3*y*y;a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k)}}
  body.computeVertexNormals();
  const knot=new T.ConeGeometry(.14,.18,14),line=new T.BufferGeometry().setFromPoints(Array.from({length:14},(_,i)=>new T.Vector3(Math.sin(i*.8)*.08,-1.1-i*.1,0)));
  const dc=document.createElement('canvas');dc.width=dc.height=32;const x=dc.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
  const dot=new T.CanvasTexture(dc),map=new Map(),fw=[],cols=['#ff5a7a','#ffd452','#6fe0ff','#9dff8a','#c58bff'];
  let W=0,H=0,raf,last=performance.now(),next=.5;
  // hình nổ: cầu 2 lớp, vòng nghiêng, trái tim, số 18
  const num=(()=>{const c=document.createElement('canvas');c.width=90;c.height=60;const g=c.getContext('2d');g.fillStyle='#fff';g.font='900 56px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('18',45,32);const d=g.getImageData(0,0,90,60).data,o=[];for(let y=0;y<60;y+=3)for(let x=0;x<90;x+=3)if(d[(y*90+x)*4+3]>128)o.push([(x-45)*7,(30-y)*7,0]);return o})();
  const shaped={ring:(i,n)=>{const t=i/n*6.283,r=i%2?330:200;return[Math.cos(t)*r,Math.sin(t)*r*.45,Math.sin(t)*r*.8]},
   heart:(i,n)=>{const t=i/n*6.283,k=i%3?17:11;return[16*Math.sin(t)**3*k,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*k,0]},
   num:i=>num[i]};
  const rk=[],fg=new T.Group();sc.add(fg);
  function rocket(px,py,col,shape){
   const pos=new Float32Array(16*3);for(let i=0;i<16;i++)pos.set([px-W/2,-H/2,-150],i*3);
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(pos,3));
   const pt=new T.Points(ge,new T.PointsMaterial({color:'#ffe9b0',map:dot,size:4*dpr,sizeAttenuation:false,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
   pt.frustumCulled=false;fg.add(pt);rk.push({pt,px,py,col,shape,l:0,z:-550+Math.random()*700})}
  function boom(px,py,col,z=0,n=300,shape){
   if(shape==='num')n=num.length;
   const pos=new Float32Array(n*3),v=[];
   for(let i=0;i<n;i++){const u=Math.random()*2-1,t=Math.random()*6.283,q=Math.sqrt(1-u*u),sp=(i%5?235:110)*(.92+Math.random()*.16);v.push(shape?shaped[shape](i,n):[q*Math.cos(t)*sp*1.3,u*sp*1.3,q*Math.sin(t)*sp*1.3]);pos.set([px-W/2,H/2-py,z],i*3)}
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(pos,3));
   const m=new T.PointsMaterial({color:col,map:dot,size:shape==='num'?12:10,sizeAttenuation:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
   const pt=new T.Points(ge,m);pt.frustumCulled=false;
   const lg=new T.BufferGeometry(),lc=new Float32Array(n*6);for(let i=0;i<n;i++)lc.set([1,1,1,0,0,0],i*6);
   lg.setAttribute('position',new T.BufferAttribute(new Float32Array(n*6),3));lg.setAttribute('color',new T.BufferAttribute(lc,3));
   const ln=new T.LineSegments(lg,new T.LineBasicMaterial({color:col,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));ln.frustumCulled=false;
   fg.add(pt,ln);fw.push({pt,ln,v,col:new T.Color(col),l:0,g:shape?.7:2.4,life:shape?2.4:2.1})}
  function frame(now){
   raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
   const r=cv.getBoundingClientRect();
   if(r.width!==W||r.height!==H){W=r.width;H=r.height;ren.setSize(W,H,false);cam.aspect=W/H||1;cam.position.z=H/2/Math.tan(Math.PI/9);cam.updateProjectionMatrix()}
   const live=new Set(f.querySelectorAll('.bBal'));
   for(const b of live){
    let o=map.get(b);
    if(!o){const gold=b.classList.contains('gold'),m=new T.MeshPhysicalMaterial({color:b.dataset.col||'#ff4466',roughness:.18,metalness:gold?.65:.1,clearcoat:1,clearcoatRoughness:.08,emissive:gold?0x664400:0});
     o=new T.Group();const k=new T.Mesh(knot,m),mb=new T.Mesh(body,m);mb.scale.y=1.18;k.position.y=-1.22;
     o.add(mb,k,new T.Line(line,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.6})));o.userData={m,ph:Math.random()*6};sc.add(o);map.set(b,o);
     const svg=b.querySelector('svg');if(svg)svg.style.opacity='0'}
    const q=b.getBoundingClientRect(),rad=q.width*.42,ph=o.userData.ph+now/900;
    o.position.set(q.left-r.left+q.width/2-W/2,H/2-(q.top-r.top+q.height*.38),0);o.scale.setScalar(rad);o.rotation.set(Math.sin(ph*.7)*.18,ph*.6,Math.sin(ph)*.12)}
   for(const[b,o]of map)if(!live.has(b)){sc.remove(o);o.userData.m.dispose();map.delete(b)}
   next-=dt;if(next<=0&&fw.length<18){next=.35+Math.random()*.45;rocket(W*(.1+Math.random()*.8),H*(.1+Math.random()*.4),cols[(Math.random()*5)|0],[null,null,'ring','heart'][(Math.random()*4)|0])}
   for(let i=rk.length-1;i>=0;i--){const e=rk[i],p=e.pt.geometry.attributes.position;e.l+=dt;const k=Math.min(1,e.l/.7);
    for(let j=15;j>0;j--)p.setXYZ(j,p.getX(j-1),p.getY(j-1),p.getZ(j-1));
    p.setXYZ(0,e.px-W/2+Math.sin(e.l*20)*3,-H/2+(H-e.py)*(1-(1-k)*(1-k)),e.z);p.needsUpdate=true;
    if(k===1){boom(e.px,e.py,e.col,e.z,420,e.shape);boom(e.px,e.py,'#ffffff',e.z,80);fg.remove(e.pt);e.pt.geometry.dispose();e.pt.material.dispose();rk.splice(i,1)}}
   for(let i=fw.length-1;i>=0;i--){const e=fw[i],p=e.pt.geometry.attributes.position;e.l+=dt;
    e.v.forEach((v,j)=>{v[0]*=.965;v[1]=v[1]*.965-e.g;v[2]*=.965;p.setXYZ(j,p.getX(j)+v[0]*dt,p.getY(j)+v[1]*dt,p.getZ(j)+v[2]*dt)});
    p.needsUpdate=true;
    const q=e.ln.geometry.attributes.position;e.v.forEach((v,j)=>{const x=p.getX(j),y=p.getY(j),z=p.getZ(j);q.setXYZ(j*2,x,y,z);q.setXYZ(j*2+1,x-v[0]*.11,y-v[1]*.11,z-v[2]*.11)});q.needsUpdate=true;
    // lóe trắng lúc mới nổ, sau đó lấp lánh rồi tàn
    const white=Math.max(0,1-e.l/.3),fade=Math.min(1,Math.max(0,2*(1-e.l/e.life))),tw=e.l>e.life*.6?.45+Math.random()*.55:1;
    for(const o of[e.pt,e.ln]){o.material.color.copy(e.col).lerp(new T.Color(1,1,1),white);o.material.opacity=fade*tw}
    if(e.l>e.life){fg.remove(e.pt,e.ln);for(const o of[e.pt,e.ln]){o.geometry.dispose();o.material.dispose()}fw.splice(i,1)}}
   fg.rotation.y=Math.sin(now/2200)*.45;fg.rotation.x=Math.sin(now/3100)*.12;
   ren.render(sc,cam)}
  raf=requestAnimationFrame(frame);
  return{boom,
   big(){boom(W/2,H*.32,'#ffd452',0,0,'num');for(let i=0;i<6;i++)setTimeout(()=>rocket(W*(.08+i*.17),H*(.12+(i%2)*.14),cols[i%5],i%2?'heart':'ring'),i*130)},
   finale(){this.big();setTimeout(()=>this.big(),1700);for(let i=0;i<12;i++)setTimeout(()=>boom(W*(.1+Math.random()*.8),H*(.1+Math.random()*.5),cols[i%5],-100,300),i*220)},
   stop(){cancelAnimationFrame(raf);ren.dispose();ren.forceContextLoss();cv.remove()}}
 }catch(e){console.warn(e);return null}
}
function balloonSVG(c,gold){const id='bb'+(++balUid);
 return `<svg viewBox="0 0 70 110" aria-hidden="true"><defs><radialGradient id="${id}" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="${c[0]}"/><stop offset=".5" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient></defs><path d="M35 78 Q28 92 37 108" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.6" stroke-linecap="round"/><path d="M35 76 L30 83 L40 83 Z" fill="${c[2]}"/><path d="M35 3 C58 3 68 22 66 40 C64 58 48 75 35 77 C22 75 6 58 4 40 C2 22 12 3 35 3Z" fill="url(#${id})"/><ellipse cx="22" cy="24" rx="7" ry="12" transform="rotate(-24 22 24)" fill="rgba(255,255,255,.5)"/><circle cx="50" cy="52" r="2.2" fill="rgba(255,255,255,.35)"/>${gold?'<path d="M35 22 L39 33 L51 34 L42 42 L45 54 L35 47 L25 54 L28 42 L19 34 L31 33Z" fill="#fff6c4" stroke="#c98a00" stroke-width="1.2"/>':''}</svg>`}

function textPoints(str){const c=document.createElement('canvas');c.width=340;c.height=190;const x=c.getContext('2d');x.fillStyle='#fff';x.font='800 150px "Baloo 2",Arial Black,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(str,170,98);
 let d;try{d=x.getImageData(0,0,340,190).data}catch(e){return[]}const pts=[];for(let y=0;y<190;y+=5)for(let xx=0;xx<340;xx+=5)if(d[(y*340+xx)*4+3]>128)pts.push([xx-170,y-98]);return pts}

function makeBalFX(cv,sky){
 const ctx=cv.getContext('2d'),TAU=Math.PI*2;
 const weak=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||4)<=2;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const MAX=weak?420:800;
 let W=0,H=0,dpr=1,raf=0,last=performance.now(),t=0,amb=0,ambT=1,dead=false,timers=[];
 const P=[],RK=[],LN=[],TX=[],FL=[],stars=[];
 function paintSky(){const x=sky.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const mx=W*.82,my=H*.14,mg=x.createRadialGradient(mx,my,0,mx,my,80);mg.addColorStop(0,'rgba(255,244,210,.5)');mg.addColorStop(1,'rgba(255,244,210,0)');x.fillStyle=mg;x.fillRect(mx-80,my-80,160,160);
  x.fillStyle='#fff4d2';x.beginPath();x.arc(mx,my,16,0,TAU);x.fill();x.fillStyle='rgba(190,180,160,.35)';x.beginPath();x.arc(mx-5,my-3,4,0,TAU);x.arc(mx+5,my+5,3,0,TAU);x.fill();
  const gy=H,u=Math.min(W/390,1.5);
  const hg=x.createLinearGradient(0,gy-170*u,0,gy);hg.addColorStop(0,'rgba(255,110,160,0)');hg.addColorStop(1,'rgba(255,110,160,.3)');x.fillStyle=hg;x.fillRect(0,gy-170*u,W,170*u);
  let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let bx=-10;bx<W;){const bw=(20+rnd()*34)*u,bh=(26+rnd()*64)*u;x.fillStyle='#0a0c2c';x.fillRect(bx,gy-bh,bw,bh);
   for(let wy=gy-bh+6*u;wy<gy-8*u;wy+=9*u)for(let wx=bx+4*u;wx<bx+bw-5*u;wx+=8*u)if(rnd()<.35){x.fillStyle=rnd()<.7?'rgba(255,210,120,.8)':'rgba(140,210,255,.7)';x.fillRect(wx,wy,3*u,4*u)}
   bx+=bw+rnd()*4*u}
  const lx=W*.3,lh=180*u;x.fillStyle='#0d1036';x.beginPath();x.moveTo(lx-14*u,gy);x.lineTo(lx-11*u,gy-lh*.8);x.lineTo(lx-5*u,gy-lh);x.lineTo(lx,gy-lh-26*u);x.lineTo(lx+5*u,gy-lh);x.lineTo(lx+11*u,gy-lh*.8);x.lineTo(lx+14*u,gy);x.closePath();x.fill();
  x.strokeStyle='rgba(120,200,255,.7)';x.lineWidth=1;x.beginPath();x.moveTo(lx,gy-lh-26*u);x.lineTo(lx,gy-lh-42*u);x.stroke();
  for(let wy=gy-lh*.78;wy<gy-6*u;wy+=7*u){x.fillStyle='rgba(130,210,255,.6)';x.fillRect(lx-2*u,wy,4*u,2.4*u)}
  const bx2=W*.68,bh2=120*u;x.fillStyle='#0d1036';x.beginPath();x.moveTo(bx2-16*u,gy);x.lineTo(bx2-12*u,gy-bh2);x.lineTo(bx2+14*u,gy-bh2-30*u);x.lineTo(bx2+16*u,gy);x.closePath();x.fill();
  x.fillStyle='rgba(255,200,120,.7)';for(let wy=gy-bh2;wy<gy-6*u;wy+=8*u)x.fillRect(bx2-8*u,wy,10*u,2.4*u)}
 function resize(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);sky.width=W*dpr;sky.height=H*dpr;paintSky();
  stars.length=0;for(let i=0;i<(weak?45:80);i++)stars.push({x:R()*W,y:R()*H*.62,r:.4+R()*1.2,ph:R()*TAU,sp:1+R()*3})}
 addEventListener('resize',resize);resize();
 function spark(x,y,vx,vy,c,life,size,grav,o){if(P.length>=MAX)return;P.push(Object.assign({x,y,x1:x,y1:y,x2:x,y2:y,x3:x,y3:y,vx,vy,cs:c[0]+','+c[1]+','+c[2],l:life,m:life,s:size,g:grav,d:.97},o))}
 function boom(x,y,kind,c,txt){c=c||pickOf(FWC);const c2=pickOf(FWC),k=weak?.65:1;
  if(kind==='mini'){for(let i=0,N=(26*k)|0;i<N;i++){const a=R()*TAU,v=40+R()*110;spark(x,y,Math.cos(a)*v,Math.sin(a)*v,c,.7+R()*.4,2,90,{d:.955})}for(let i=0;i<8;i++)spark(x,y,rand(-60,60),rand(-80,20),[255,255,255],.6,1.4,60,{tw:1})}
  else if(kind==='ring'){const N=(48*k)|0;for(let i=0;i<N;i++){const a=i/N*TAU;spark(x,y,Math.cos(a)*150,Math.sin(a)*150,c,1.4,2.3,50,{d:.962})}for(let i=0;i<N/2;i++){const a=i/(N/2)*TAU+.1;spark(x,y,Math.cos(a)*80,Math.sin(a)*80,c2,1.2,2,50,{d:.96})}}
  else if(kind==='heart'){const N=(72*k)|0;for(let i=0;i<N;i++){const a=i/N*TAU,hx=16*Math.pow(Math.sin(a),3),hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a));spark(x,y,hx*14,hy*14,c,1.9,2.6,25,{d:.962,tw:1})}}
  else if(kind==='willow'){for(let i=0,N=(70*k)|0;i<N;i++){const a=R()*TAU,v=30+R()*120;spark(x,y,Math.cos(a)*v,Math.sin(a)*v,[255,200,90],2.6+R(),1.8,55,{d:.975,crackle:1})}}
  else if(kind==='text'){const pts=textPoints(txt||'18'),s=3.71*Math.min(1.25,W/360);for(const p of pts)spark(x,y,p[0]*s,p[1]*s,c,2.4,2.5,6,{d:.94,tw:1})}
  else{for(let i=0,N=(70*k)|0;i<N;i++){const a=R()*TAU,v=(.35+R()*.65)*170;spark(x,y,Math.cos(a)*v,Math.sin(a)*v,R()<.7?c:c2,1.3+R()*.5,2.2,60,{d:.962,crackle:kind==='crackle'?1:0})}}
  FL.push({x,y,t:0,cs:c[0]+','+c[1]+','+c[2]})}
 function launch(tx,ty,kind,c){RK.push({sx:tx+rand(-40,40),sy:H+10,tx,ty,k:0,dur:.65+R()*.35,kind:kind||pickOf(['peony','peony','ring','willow','crackle']),c})}
 function later(fn,ms){const id=setTimeout(()=>{if(!dead)fn()},ms);timers.push(id)}
 function volley(n){for(let i=0;i<n;i++)later(()=>launch(rand(W*.15,W*.85),rand(H*.1,H*.4)),i*220)}
 function lanterns(n){for(let i=0;i<n;i++)later(()=>LN.push({x:rand(W*.08,W*.92),y:H+20,vy:-(20+R()*16),ph:R()*TAU,s:13+R()*9}),i*260)}
 function float(x,y,txt,c){TX.push({x,y,txt,cs:c.join(','),t:0})}
 function finale(){later(()=>boom(W/2,H*.34,'heart',[255,111,165]),0);later(()=>launch(W*.22,H*.22,'ring'),350);later(()=>launch(W*.78,H*.22,'ring'),500);
  later(()=>launch(W/2,H*.3,'text',[255,214,90]),900);later(()=>{launch(W*.3,H*.15,'willow');launch(W*.7,H*.15,'willow')},1500);later(()=>volley(5),1900);later(()=>lanterns(10),2000)}
 function frame(now){if(dead)return;if(!cv.isConnected){stop();return}raf=requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter';
  for(const s of stars){ctx.globalAlpha=.2+.6*Math.abs(Math.sin(t*s.sp+s.ph));ctx.fillStyle='#dfeaff';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,TAU);ctx.fill()}
  if(amb>0){ambT-=dt;if(ambT<=0){ambT=amb*(.7+R()*.6);launch(rand(W*.12,W*.88),rand(H*.1,H*.42))}}
  for(let i=RK.length-1;i>=0;i--){const r=RK[i];r.k+=dt/r.dur;const k=Math.min(1,r.k),e=1-(1-k)*(1-k),x=r.sx+(r.tx-r.sx)*e+Math.sin(k*9)*4*(1-k),y=r.sy+(r.ty-r.sy)*e;
   spark(x,y,rand(-12,12),rand(10,50),[255,220,150],.45,1.7,0,{d:.9});ctx.globalAlpha=1;ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.arc(x,y,2.4,0,TAU);ctx.fill();
   if(r.k>=1){RK.splice(i,1);boom(r.tx,r.ty,r.kind,r.c,r.kind==='text'?'18':null)}}
  for(let i=FL.length-1;i>=0;i--){const f=FL[i];f.t+=dt;const k=f.t/.3;if(k>=1){FL.splice(i,1);continue}const rad=60+160*k,g=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,rad);g.addColorStop(0,`rgba(${f.cs},${.38*(1-k)})`);g.addColorStop(1,`rgba(${f.cs},0)`);ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(f.x-rad,f.y-rad,rad*2,rad*2)}
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;
   if(p.l<=0){if(p.crackle&&P.length<MAX-6)for(let j=0;j<4;j++)spark(p.x,p.y,rand(-60,60),rand(-60,60),[255,255,255],.45,1.3,40,{d:.95});P[i]=P[P.length-1];P.pop();continue}
   const dr=Math.pow(p.d,dt*60);p.vx*=dr;p.vy*=dr;p.vy+=p.g*dt;p.x3=p.x2;p.y3=p.y2;p.x2=p.x1;p.y2=p.y1;p.x1=p.x;p.y1=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
   const k=p.l/p.m,a=Math.min(1,k*1.6)*(p.tw?.65+.35*Math.sin(t*40+i):1);
   ctx.globalAlpha=1;ctx.lineWidth=p.s*.9;ctx.lineCap='round';ctx.strokeStyle=`rgba(${p.cs},${a*.5})`;ctx.beginPath();ctx.moveTo(p.x3,p.y3);ctx.lineTo(p.x2,p.y2);ctx.lineTo(p.x1,p.y1);ctx.lineTo(p.x,p.y);ctx.stroke();
   ctx.fillStyle=`rgba(${p.cs},${a})`;ctx.beginPath();ctx.arc(p.x,p.y,p.s*(.55+.6*k),0,TAU);ctx.fill()}
  for(let i=LN.length-1;i>=0;i--){const l=LN[i];l.y+=l.vy*dt;l.x+=Math.sin(t*.8+l.ph)*14*dt;if(l.y<-50){LN.splice(i,1);continue}
   const fl=.8+.2*Math.sin(t*9+l.ph),g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.s*3.2);g.addColorStop(0,`rgba(255,170,70,${.5*fl})`);g.addColorStop(1,'rgba(255,170,70,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(l.x-l.s*3.2,l.y-l.s*3.2,l.s*6.4,l.s*6.4);
   ctx.fillStyle=`rgba(255,196,110,${.85*fl})`;ctx.beginPath();ctx.moveTo(l.x-l.s*.5,l.y+l.s*.6);ctx.lineTo(l.x-l.s*.7,l.y-l.s*.5);ctx.quadraticCurveTo(l.x,l.y-l.s*1.1,l.x+l.s*.7,l.y-l.s*.5);ctx.lineTo(l.x+l.s*.5,l.y+l.s*.6);ctx.closePath();ctx.fill();
   ctx.fillStyle=`rgba(255,250,220,${fl})`;ctx.beginPath();ctx.arc(l.x,l.y+l.s*.45,l.s*.22,0,TAU);ctx.fill()}
  ctx.globalCompositeOperation='source-over';ctx.textAlign='center';
  for(let i=TX.length-1;i>=0;i--){const q=TX[i];q.t+=dt;const k=q.t/1;if(k>=1){TX.splice(i,1);continue}ctx.globalAlpha=1-k*k;ctx.font='800 '+(20+10*Math.min(1,q.t*6))+'px "Baloo 2",system-ui,sans-serif';ctx.fillStyle=`rgb(${q.cs})`;ctx.shadowColor=`rgba(${q.cs},.8)`;ctx.shadowBlur=12;ctx.fillText(q.txt,q.x,q.y-k*46);ctx.shadowBlur=0}
  ctx.globalAlpha=1}
 raf=requestAnimationFrame(frame);
 function stop(){if(dead)return;dead=true;cancelAnimationFrame(raf);removeEventListener('resize',resize);timers.forEach(clearTimeout);timers=[]}
 return{boom,launch,volley,lanterns,float,finale,stop,setAmbient(s){amb=s;ambT=.4},clear(){P.length=RK.length=LN.length=TX.length=FL.length=0;timers.forEach(clearTimeout);timers=[]}};
}
let balAc=null;
function balSnd(f,d,type,vol){try{balAc=balAc||new(window.AudioContext||window.webkitAudioContext)();const o=balAc.createOscillator(),g=balAc.createGain();o.type=type||'triangle';o.frequency.setValueAtTime(f,balAc.currentTime);o.frequency.exponentialRampToValueAtTime(f*.6,balAc.currentTime+d);g.gain.setValueAtTime(vol||.06,balAc.currentTime);g.gain.exponentialRampToValueAtTime(.0001,balAc.currentTime+d);o.connect(g);g.connect(balAc.destination);o.start();o.stop(balAc.currentTime+d)}catch(e){}}

const Scene={
 go(url,title,sub,before){try{before&&before()}catch(e){}cap.innerHTML=(title||'')+(sub?'<small>'+sub+'</small>':'');cur.classList.remove('open');cur.classList.add('on');whoosh(true);
  sessionStorage.setItem('scIn',title||'1');setTimeout(()=>location.href=url,1300)},
 arrive(){if(!sessionStorage.getItem('scIn'))return;sessionStorage.removeItem('scIn');cap.textContent='';cur.classList.add('on','open');cur.querySelectorAll('i').forEach(i=>i.style.transform='scaleY(1)');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{cur.classList.remove('on');cur.querySelectorAll('i').forEach(i=>i.style.transform='');whoosh(false)}))},
 card(t,s,ms){const c=$('div','scCard','<b>'+t+'</b><span>'+(s||'')+'</span>');document.body.appendChild(c);requestAnimationFrame(()=>c.classList.add('on'));setTimeout(()=>{c.classList.remove('on');setTimeout(()=>c.remove(),600)},ms||2600)},
 env:null,level(t){const E=Scene.env||ENV,i=Math.floor(t*10);if(i<0||i>=E.length)return 0;return +E[i]/9},
 /* gắn nhạc: gọi cb(level 0..1, beat true/false) mỗi khung hình; cues = [[giây, hàm], ...] chạy một lần khi bài hát đi qua mốc đó */
 bind(audio,cb,cues){let avg=.3,lastBeat=0,fired=new Set(),prevT=0;const eq=$('div','scEq');eq.setAttribute('aria-hidden','true');for(let i=0;i<34;i++)eq.appendChild($('i'));document.body.appendChild(eq);const bars=[...eq.children];
  (function tick(){requestAnimationFrame(tick);if(audio.paused){bars.forEach(b=>b.style.height='4px');return}
   const t=audio.currentTime,l=Scene.level(t);avg+=(l-avg)*.04;const now=performance.now(),beat=l>avg*1.18&&l>.3&&now-lastBeat>380;if(beat)lastBeat=now;
   document.documentElement.style.setProperty('--lv',l.toFixed(2));
   bars.forEach((b,i)=>{const k=Math.abs(Math.sin(t*3+i*.7))*.6+.4;b.style.height=Math.max(4,l*80*k*(beat?1.25:1))+'px'});
   if(t<prevT-2)fired.clear();prevT=t;
   (cues||[]).forEach(([s,fn],i)=>{if(t>=s&&t<s+1.5&&!fired.has(i)){fired.add(i);fn(t)}});
   cb&&cb(l,beat,t)})()},
 sparkles(){const E=['✨','⭐','💖','🎈','❄️'];let last=0;addEventListener('pointermove',e=>{const n=performance.now();if(n-last<60)return;last=n;const s=$('i','scSp',E[(R()*E.length)|0]);s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.setProperty('--dx',rand(-40,40)+'px');s.style.setProperty('--dy',rand(10,60)+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),900)},{passive:true})},
 pop(x,y,em){for(let i=0;i<8;i++){const s=$('i','scSp',em||'🎉');s.style.left=x+'px';s.style.top=y+'px';s.style.fontSize='20px';s.style.zIndex=1000;s.style.setProperty('--dx',rand(-90,90)+'px');s.style.setProperty('--dy',rand(-90,60)+'px');document.body.appendChild(s);setTimeout(()=>s.remove(),900)}},
 /* ---- game 4: nổ 18 bóng bay trong 25 giây ---- */
 balloonGame(onWin,sfx){
  if(!document.getElementById('bBalCss')){const st=$('style');st.id='bBalCss';st.textContent=BAL_CSS;document.head.appendChild(st)}
  const g=$('div','scGame scBalG');
  g.innerHTML='<canvas class="bsky"></canvas><canvas class="bfx"></canvas><button class="x" aria-label="Đóng">✕</button><h3>Nổ 18 bóng bay 🎈</h3><div class="hud"><span id="bs">🎈 0/18</span><span id="bt">⏱ 25</span></div><div class="scField"></div><div class="bBanner"></div><div class="end"><div><h3></h3><p></p><button class="scBtn r">Chơi lại</button><button class="scBtn g c">Đóng</button></div></div>';
  document.body.appendChild(g);g.classList.add('on');
  const f=g.querySelector('.scField'),end=g.querySelector('.end'),ban=g.querySelector('.bBanner'),fx=makeBalFX(g.querySelector('.bfx'),g.querySelector('.bsky')),b3=makeBal3D(f);
  const GOLD_AT=[6,16,27];let n,time,iv,sp,spawned,combo,lastPop,half,over,banT,endT;
  const bs=()=>g.querySelector('#bs'),bt=()=>g.querySelector('#bt');
  function banner(t,s,ms){ban.innerHTML=t+(s?'<small>'+s+'</small>':'');ban.classList.add('on');clearTimeout(banT);banT=setTimeout(()=>ban.classList.remove('on'),ms||1800)}
  function stop(){clearInterval(iv);clearInterval(sp);clearTimeout(endT)}
  function show(w){end.classList.add('on');end.querySelector('h3').textContent=w?'Nổ đủ 18 bóng! 🎉':'Hết giờ rồi ⏱';end.querySelector('p').textContent=w?'Mỗi quả bóng một tuổi của Vượng.':'Bạn nổ được '+n+'/18. Thử lại nhé!';end.querySelector('.r').textContent=w?'Chơi lại':'Thử lại';if(w){fx.setAmbient(1.1);onWin&&onWin()}}
  function fin(w){if(over)return;over=true;stop();f.innerHTML='';if(w){b3||fx.finale();b3&&b3.finale();banner('18 tuổi rồi! 🎉','Mỗi quả bóng một tuổi của Vượng',2800);endT=setTimeout(()=>show(true),3000)}else show(false)}
  function pop(b,col,gold){
   if(!b.parentNode||over)return;
   const r=b.getBoundingClientRect(),gr=g.getBoundingClientRect(),x=r.left-gr.left+r.width/2,y=r.top-gr.top+r.height*.38,rgb=hex2rgb(col[1]);
   b.remove();n++;sfx&&sfx();if(b3){b3.boom(x,y,col[1],0,gold?500:300,gold?'heart':undefined);if(combo>=3)b3.boom(x,y,'#ffd452',0,160,'ring');if(n===9)b3.big()}
   const now=performance.now();combo=now-lastPop<1300?combo+1:1;lastPop=now;
   if(gold){b3||fx.boom(x,y,'heart',[255,214,90]);b3||fx.boom(x,Math.max(40,y-70),'willow',[255,200,87]);time+=3;bt().textContent='⏱ '+time;banner('Bóng vàng! ✨','+3 giây · pháo hoa trái tim',1900);balSnd(880,.25,'sine',.07)}
   else{b3||fx.boom(x,y,combo>=3&&combo%3===0?'ring':'mini',rgb);balSnd(300+Math.min(combo,8)*50,.12,'triangle',.05)}
   if(combo>=3)fx.float(x,y-24,'COMBO x'+combo,rgb);
   if(combo>=4&&combo%4===0)(b3||fx.volley(2));
   bs().textContent='🎈 '+n+'/18';
   if(n>=9&&!half){half=true;fx.lanterns(9);b3||fx.launch(g.clientWidth/2,g.clientHeight*.25,'ring');banner('Nửa chặng đường 🏮','Đèn trời bay lên chúc mừng',2200)}
   if(n>=18)fin(true)}
  function spawn(){
   if(over)return;const gold=GOLD_AT.indexOf(spawned)>=0,col=gold?BAL_GOLD:BAL_COLS[spawned%6];spawned++;
   const b=$('div','bBal'+(gold?' gold':''),balloonSVG(col,gold)),w=f.clientWidth,h=f.clientHeight;
   b.style.left=rand(2,Math.max(10,w-72))+'px';b.style.setProperty('--h',(h+220)+'px');b.style.setProperty('--sw',rand(-40,40)+'px');b.style.animationDuration=(gold?rand(3.8,4.6):rand(4.5,7))+'s';
   b.dataset.col=col[1];b.addEventListener('pointerdown',e=>{e.preventDefault();pop(b,col,gold)});f.appendChild(b);setTimeout(()=>b.remove(),gold?5200:7200)}
  function start(){
   stop();end.classList.remove('on');f.innerHTML='';fx.clear();fx.setAmbient(0);over=false;n=0;time=25;spawned=0;combo=0;lastPop=0;half=false;bs().textContent='🎈 0/18';bt().textContent='⏱ 25';
   banner('Chạm bóng để bắn pháo hoa! 🎆','Bóng vàng thưởng thêm giờ',2000);
   iv=setInterval(()=>{if(!g.isConnected){close();return}time--;bt().textContent='⏱ '+Math.max(0,time);if(time<=0)fin(false)},1000);
   sp=setInterval(spawn,620);spawn()}
  const close=()=>{stop();clearTimeout(banT);fx.stop();b3&&b3.stop();g.remove()};g.querySelector('.x').onclick=close;g.querySelector('.c').onclick=close;g.querySelector('.r').onclick=start;start()},
 /* ---- game 2: lật thẻ Noel ---- */
 memoryGame(onWin){const E=['🎄','🎅','⛪','🛵','🧋','🎁','⭐','🎂'],d=[...E,...E].sort(()=>R()-.5);const g=$('div','scGame');
  g.innerHTML='<button class="x" aria-label="Đóng">✕</button><h3>Lật thẻ Noel 🎴</h3><div class="hud"><span id="mm">Lượt: 0</span><span id="mp">Cặp: 0/8</span></div><div class="scMem"></div><div class="end"><div><h3>Giỏi quá! 🎉</h3><p></p><button class="scBtn r">Chơi lại</button><button class="scBtn g c">Đóng</button></div></div>';
  document.body.appendChild(g);g.classList.add('on');const grid=g.querySelector('.scMem'),end=g.querySelector('.end');let open=[],moves,pairs,lock;
  function build(){grid.innerHTML='';end.classList.remove('on');moves=0;pairs=0;lock=false;open=[];g.querySelector('#mm').textContent='Lượt: 0';g.querySelector('#mp').textContent='Cặp: 0/8';d.sort(()=>R()-.5);
   d.forEach(v=>{const c=$('button','scCardM','<div><span class="a">🎁</span><span class="b">'+v+'</span></div>');c.dataset.v=v;c.onclick=()=>{if(lock||c.classList.contains('f'))return;c.classList.add('f');open.push(c);if(open.length<2)return;moves++;g.querySelector('#mm').textContent='Lượt: '+moves;
    const[a,b]=open;if(a.dataset.v===b.dataset.v){a.classList.add('ok');b.classList.add('ok');open=[];pairs++;g.querySelector('#mp').textContent='Cặp: '+pairs+'/8';const r=a.getBoundingClientRect();Scene.pop(r.left,r.top,'⭐');
     if(pairs===8)setTimeout(()=>{end.classList.add('on');end.querySelector('p').textContent='Xong sau '+moves+' lượt. Qua sinh nhật Vượng thôi!';onWin&&onWin()},600)}
    else{lock=true;setTimeout(()=>{a.classList.remove('f');b.classList.remove('f');open=[];lock=false},800)}};grid.appendChild(c)})}
  g.querySelector('.x').onclick=()=>g.remove();g.querySelector('.c').onclick=()=>g.remove();g.querySelector('.r').onclick=build;build()}
};
window.Scene=Scene;
document.readyState==='loading'?addEventListener('DOMContentLoaded',()=>{Scene.arrive();Scene.sparkles()}):(Scene.arrive(),Scene.sparkles());
})();
