// 내 땅 키우기 · 모양 · 꼬마 캐릭터 · 시설 모양 · 도청 · 캐릭터 고르기 (4~8)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ── 4. 모양 도구 ──
const Mc={};const M=(c,o)=>{if(!o){if(!Mc[c])Mc[c]=new THREE.MeshStandardMaterial({color:c,roughness:.85});return Mc[c];}return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));};
function box(g,w,h,d,c,x,y,z){const n=g.userData.bn=(g.userData.bn||0)+1,e=Math.min(n,30)*.0004;   // 0.8.1 : 크기는 그대로 · 높이만 아주 살짝 (간판·창문이 벽에 묻히던 것 고침)
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h+e,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
function roof(g,w,d,h,x,y,z,c='#3d434c'){const gg=new THREE.ConeGeometry(1,1,4,1);gg.rotateY(Math.PI/4);const m=new THREE.Mesh(gg,M(c));m.scale.set(w*.72,h,d*.72);m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m);return m;}
function sph(g,r,c,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,7),M(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m;}
function cyl(g,r1,r2,h,c,x,y,z,s=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),M(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function treeAt(g,x,z,s=1,c='#3f8f3f'){cyl(g,.15*s,.2*s,1.1*s,'#7a5a3a',x,.55*s,z,6);sph(g,.85*s,c,x,1.6*s,z);}
const TXC={};   // 같은 글씨판 그림은 한 번만 만들어 같이 씀
function txtPlane(g,t,w,h,bg,fg,x,y,z,ry=0){const tk=[t,w,h,bg,fg].join('|');if(TXC[tk]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),TXC[tk]);m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;}const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.fillStyle=fg;const fnt=q=>`bold ${Math.round(q)}px "Malgun Gothic", "맑은 고딕", sans-serif`;c.font=fnt(cv.height*.55);const tw=c.measureText(t).width;if(tw>240)c.font=fnt(cv.height*.55*240/tw);c.textAlign='center';c.textBaseline='middle';c.fillText(t,128,cv.height/2+2);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),TXC[tk]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;}
const winM=new THREE.MeshStandardMaterial({color:'#7fa6c9',roughness:.3,emissive:'#000000'});winM.userData.win=1;   // 밤에 창문 불
// Shared emissive materials: keep them out of the plain vertex-color bake.
const growGlowMats=new Map(),growGlowTex=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
growGlowTex.needsUpdate=true;
let growGlowHour=12,growGlowDark=0;
// Sign colors are baked as vertex colors into one material per city chunk.
const growGlowSignBatch=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,emissive:0xffffff,emissiveIntensity:0,roughness:.72});
growGlowSignBatch.userData.growGlow='sign';
growGlowSignBatch.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');};
growGlowSignBatch.customProgramCacheKey=()=> 'grow-sign-color-266';
function growGlowLevel(k){return growGlowDark*(k==='shop'?(growGlowHour>=23||growGlowHour<6?.30:1.28):k==='house'?(growGlowHour>=0&&growGlowHour<5?.45:1.12):k==='sign'?(growGlowHour>=23||growGlowHour<6?.20:.76):1.35);}
function growGlowMaterial(c,k='sign'){
 const col=new THREE.Color(c),key=k+':'+col.getHexString();
 if(!growGlowMats.has(key)){const m=new THREE.MeshStandardMaterial({color:col,map:growGlowTex,emissive:k==='house'||k==='shop'?0xffd68d:col,emissiveIntensity:growGlowLevel(k),roughness:.72});m.userData.growSurface=1;m.userData.growGlow=k;growGlowMats.set(key,m);}
 return growGlowMats.get(key);
}
function growGlowTick(h,t){const dark=Math.round(Math.max(0,Math.min(1,(.67-t)/.58))*20)/20;if(dark===growGlowDark&&Math.floor(h)===Math.floor(growGlowHour))return;growGlowHour=h;growGlowDark=dark;growGlowSignBatch.emissiveIntensity=growGlowLevel("sign");for(const m of growGlowMats.values())m.emissiveIntensity=growGlowLevel(m.userData.growGlow);}
function wins(g,w,h,d,y0,floors,fh,z=0){for(let f=0;f<floors;f++){const m=new THREE.Mesh(new THREE.BoxGeometry(w*.86,fh*.42,d+.04),winM);m.position.set(0,y0+f*fh+fh*.5,z);g.add(m);}}   // z : 건물이 앞뒤로 치우친 만큼 (2.7.7 : 창문만 가운데 남아 선반처럼 튀어나오던 것)
// 2.7.7 : 기둥·지붕에 다는 간판 = 판 + 앞 글씨 (two 면 뒤 글씨도) → 뒤에서 봐도 비지 않고 글씨가 거꾸로 보이지 않음
function signBoard(g,t,w,h,bg,fg,x,y,z,two){const b=box(g,w+.06,h+.06,.06,bg,x,y,z-.035);b.userData.flat=1;txtPlane(g,t,w,h,bg,fg,x,y,z+.01);if(two)txtPlane(g,t,w,h,bg,fg,x,y,z-.08,Math.PI);return b;}

// 2.7.7 : 박공(지붕 옆 삼각벽) · 가로 w · 높이 h · 두께 t (비어 보이던 지붕 옆을 막음)
function gable(g,w,h,t,c,x,y,z,ry=0){const P=[],q=[[-w/2,0],[w/2,0],[0,h]],a=q.map(([u,v])=>[u,v,t/2]),b=q.map(([u,v])=>[u,v,-t/2]),tri=(...l)=>l.forEach(v=>P.push(...v));tri(a[0],a[1],a[2]);tri(b[1],b[0],b[2]);for(let k=0;k<3;k++){const n=(k+1)%3;tri(b[k],b[n],a[n]);tri(b[k],a[n],a[k]);}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.computeVertexNormals();const m=new THREE.Mesh(G,typeof c==='string'?M(c):c);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);return m;}

// 표지판 그림
function signCanvas(k){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.textAlign='center';
  if(k==='juso'){g.fillStyle='#1f4ea3';g.fillRect(8,8,112,112);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(16,16,96,96);g.fillStyle='#fff';g.font='bold 40px "Malgun Gothic", "맑은 고딕", sans-serif';g.fillText('455',64,78);}
  if(k==='myeong'){g.fillStyle='#1f4ea3';g.beginPath();g.moveTo(2,64);g.lineTo(22,32);g.lineTo(106,32);g.lineTo(126,64);g.lineTo(106,96);g.lineTo(22,96);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.font='bold 22px "Malgun Gothic", "맑은 고딕", sans-serif';g.fillText('도청대로',64,72);}
  if(k==='jijeom'){g.fillStyle='#f2c400';g.fillRect(10,10,108,108);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(13,13,102,102);g.fillStyle='#111';g.font='bold 19px "Malgun Gothic", "맑은 고딕", sans-serif';g.fillText('다마',64,56);g.fillText('1234 5678',64,84);}
  return cv;}
const SIGN={juso:signCanvas('juso'),myeong:signCanvas('myeong'),jijeom:signCanvas('jijeom')};
// 0.9 도로명판 (주소정보시설규칙 별표 2) : 한 방향용 = 가는 쪽 한쪽 끝이 뾰족 · 시작 번호와 끝 번호 / 양방향용 = 양쪽 끝이 뾰족 · 왼쪽 직전 번호 · 오른쪽 직후 번호
//   kind 'R' (오른쪽 한 방향) · 'L' (왼쪽 한 방향) · 'B' (양방향) · a,b = 번호
// 3.0 : 글씨 그림은 그래픽 쪽으로 보내는 그 순간에만 그림 — 같은 크기끼리 종이 한 장을 돌려 씀 (전에는 판 수백 장이 메모리에 계속 남아 있었음 · 보이는 모양은 그대로)
const LAZY_CV={};function lazyTex(w,h,draw){const k=w+'x'+h,S=LAZY_CV[k]||(LAZY_CV[k]=(()=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return{cv,g:cv.getContext('2d'),own:null};})()),t=new THREE.CanvasTexture(S.cv);
  Object.defineProperty(t,'image',{configurable:true,get(){if(S.own!==t){S.own=t;const g=S.g;g.save();g.clearRect(0,0,w,h);draw(g);g.restore();}return S.cv;},set(){}});t.growLazy={w,h};return t;}
const RSC={};function roadSignTex(name,kind,a,b){const k=[name,kind,a,b].join('|');if(RSC[k])return RSC[k];return RSC[k]=lazyTex(512,128,g=>{
  const L=kind==='L'||kind==='B',R=kind==='R'||kind==='B',sh=(o)=>{g.beginPath();g.moveTo(L?4+o:26+o,64);if(L){g.quadraticCurveTo(14+o,22+o,48+o,8+o);}else{g.lineTo(26+o,22+o);g.quadraticCurveTo(26+o,8+o,40+o,8+o);}
    g.lineTo(R?464-o:472-o,8+o);if(R)g.quadraticCurveTo(498-o,22+o,508-o,64);else{g.quadraticCurveTo(486-o,8+o,486-o,22+o);g.lineTo(486-o,64);}
    if(R)g.quadraticCurveTo(498-o,106-o,464-o,120-o);else{g.lineTo(486-o,106-o);g.quadraticCurveTo(486-o,120-o,472-o,120-o);}g.lineTo(L?48+o:40+o,120-o);if(L)g.quadraticCurveTo(14+o,106-o,4+o,64);else{g.quadraticCurveTo(26+o,120-o,26+o,106-o);g.lineTo(26+o,64);}g.closePath();};
  g.fillStyle='#1f4ea3';sh(0);g.fill();g.strokeStyle='#fff';g.lineWidth=4;sh(9);g.stroke();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  if(kind==='B'&&a==null){let fs=66;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;while(g.measureText(name).width>390&&fs>22){fs-=4;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;}g.fillText(name,256,66);}   // 번호 없이 이름만
  else if(kind==='B'){let fs=58;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;while(g.measureText(name).width>270&&fs>22){fs-=4;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;}g.fillText(name,256,66);g.font='bold 34px "Malgun Gothic", "맑은 고딕", sans-serif';g.fillText(String(a),70,66);g.fillText(String(b),442,66);}
  else{let fs=56;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;while(g.measureText(name).width>280&&fs>22){fs-=4;g.font=`bold ${fs}px "Malgun Gothic", "맑은 고딕", sans-serif`;}g.fillText(name,R?205:307,66);
    g.font='bold 30px "Malgun Gothic", "맑은 고딕", sans-serif';g.fillText(R?`${a}→${b}`:`${b}←${a}`,R?410:102,68);}});}

// ── 5. 꼬마 캐릭터 (임시 모양) ──
function makeKid(k){
  const g=new THREE.Group(),skin='#f6d2b4';
  const C={juso:{shirt:'#2f6fd0',pants:'#1a2b4c',hair:'#3a2a20'},myeong:{shirt:'#5bb0e6',pants:'#2b3d66',hair:'#5a3a22'},jijeom:{shirt:'#f2c400',pants:'#3b3b3b',hair:'#1f1a16'}}[k];
  const legs=[],arms=[];
  for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*.28,1.0,0);cyl(l,.2,.18,.9,C.pants,0,-.45,0);sph(l,.24,'#2a2a2a',0,-.92,.08,1,.6,1.4);g.add(l);legs.push(l);}
  cyl(g,.55,.62,1.1,C.shirt,0,1.5,0);
  for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.68,1.95,0);cyl(a,.15,.14,.85,C.shirt,0,-.38,0);sph(a,.17,skin,0,-.86,0);g.add(a);arms.push(a);}
  const head=new THREE.Group();head.position.y=2.75;g.add(head);
  sph(head,.95,skin,0,0,0);sph(head,1.0,C.hair,0,.28,-.12,1,.75,1);
  for(const s of[-1,1]){sph(head,.13,'#1a1a1a',s*.33,.02,.85,1,1.25,.6);sph(head,.05,'#ffffff',s*.30,.08,.93);sph(head,.13,'#f29b9b',s*.55,-.25,.7,1,.6,.5);}
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,6,12,Math.PI),M('#7a2b2b'));mouth.rotation.z=Math.PI;mouth.position.set(0,-.28,.9);head.add(mouth);
  const st=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(SIGN[k]),transparent:true,alphaTest:.1,side:THREE.DoubleSide});
  if(k==='juso'){cyl(arms[1],.05,.05,1.6,'#8a96a6',0,0,.15);const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),st);sg.position.set(0,.9,.18);arms[1].add(sg);arms[1].userData.hold=-.35;}
  if(k==='myeong'){const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.0),st);sg.position.set(0,1.15,.2);head.add(sg);box(head,1.6,.12,1.6,'#1f4ea3',0,.9,0);}
  if(k==='jijeom'){const sg=new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),st);sg.position.set(0,1.55,.63);g.add(sg);const hat=new THREE.Mesh(new THREE.ConeGeometry(.75,.8,4),M('#222'));hat.rotation.y=Math.PI/4;hat.position.y=1.05;head.add(hat);}
  g.userData={legs,arms,head};g.scale.setScalar(1.15);return g;}

// ── 6. 시설 모양 (임시 · 앞쪽 = +z) · 칸 크기 w×d → 가로 w*2, 세로 d*2 ──
let ADDR_SIGN=null;
// 중·고등학교 (2.7.7 새로) : 본관 네 층 + 가운데 시계탑 + 운동장 · 창문은 앞뒤 벽에 붙음
function schoolAt(n,wall,acc,sbg,name,hi){const g=new THREE.Group(),fh=1.18,H=n*fh+.24,zb=-2.35,zt=-.72;
  box(g,11.76,.12,7.8,'#d8ceb9',0,.06,0);
  box(g,10.6,H,3,wall,0,H/2,zb);wins(g,10.6,H,3,.2,n,fh,zb);for(let f=0;f<=n;f++)box(g,10.7,.13,3.1,acc,0,f?.2+f*fh:.18,zb);box(g,10.72,.2,3.12,'#ffffff',0,H+.06,zb);
  if(hi)for(const x of[-3.9,3.9])box(g,2,.7,1.8,wall,x,H+.5,zb);   // 옥상 계단실
  const T=H+1.7;box(g,2.5,T,1.6,wall,0,T/2,zt);for(const x of[-1.2,1.2])box(g,.16,T-.02,1.68,acc,x,T/2-.01,zt);box(g,2.74,.2,1.84,acc,0,T+.1,zt);const zf=zt+.8;
  const w=new THREE.Mesh(new THREE.BoxGeometry(1.5,H-2.5,.05),winM);w.position.set(0,1.72+(H-2.5)/2,zf+.01);g.add(w);for(const y of[2.35,3.1])if(y<H-1)box(g,1.5,.06,.07,wall,0,y,zf+.01);   // 계단탑 창
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.09,20),M(acc)),face=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.12,20),M('#ffffff'));for(const c of[rim,face]){c.rotation.x=Math.PI/2;c.position.set(0,T-.78,zf+.04);g.add(c);}   // 시계
  box(g,.07,.36,.03,'#26313d',0,T-.62,zf+.12);const hh=box(g,.07,.26,.03,'#26313d',.1,T-.84,zf+.12);hh.rotation.z=1.05;
  txtPlane(g,name,2.2,.46,sbg,'#fff',0,H-.5,zf+.05);
  box(g,1.7,1.36,.08,'#ffffff',0,.76,zf+.03);box(g,1.5,1.26,.08,'#8fc3dd',0,.75,zf+.06);box(g,.05,1.26,.03,'#ffffff',0,.75,zf+.11);box(g,2.5,.12,1.0,acc,0,1.52,zf+.45);for(const x of[-1.1,1.1])box(g,.1,1.36,.1,'#ffffff',x,.8,zf+.85);box(g,2.5,.1,1.1,'#c9bfaa',0,.15,zf+.5);   // 현관
  box(g,6.2,.05,2.9,'#c98d62',-2.6,.145,2.1);box(g,5.9,.03,.06,'#ffffff',-2.6,.185,.8);box(g,5.9,.03,.06,'#ffffff',-2.6,.185,3.4);for(const x of[-5.5,-2.6,.3])box(g,.06,.03,2.6,'#ffffff',x,.185,2.1);   // 운동장
  for(const x of[-5.4,.2]){for(const z of[1.6,2.6])box(g,.07,.62,.07,'#f4f4f4',x,.47,z);box(g,.07,.07,1.07,'#f4f4f4',x,.78,2.1);}   // 골대
  for(const[x,z]of[[1.7,3.2],[3.3,3.2],[4.9,3.2],[5.2,1.2]])treeAt(g,x,z,.62);
  return g;}
const MAKE={
  lamp(){const g=new THREE.Group();cyl(g,.08,.1,3.6,'#5a6270',0,1.8,0,6);box(g,.9,.1,.12,'#5a6270',.35,3.55,0);const b=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshStandardMaterial({color:'#fff7d0',emissive:'#000000'}));b.position.set(.7,3.4,0);g.add(b);g.userData.bulb=b;return g;},
  house(){const g=new THREE.Group();box(g,3,2.3,3,'#f4ead8',0,1.15,0);roof(g,4.1,4.1,1.7,0,2.3,0,'#b5523b');box(g,.8,1.3,.1,'#6b4a2e',0,.65,1.52);box(g,.7,.6,.08,'#9ec7e8',-.85,1.45,1.52);return g;},
  hanok(){const g=new THREE.Group();box(g,3.4,.4,3,'#b9ae96',0,.2,0);box(g,3,1.7,2.4,'#f3eee2',0,1.25,0);
    for(const x of[-1.45,0,1.45])box(g,.18,1.7,.18,'#7a4e2c',x,1.25,1.2);box(g,3,.18,.18,'#7a4e2c',0,2.05,1.2);
    const r=new THREE.Mesh(new THREE.BoxGeometry(4.2,.5,3.6),M('#3b3f46'));r.position.y=2.35;r.castShadow=true;g.add(r);box(g,3.2,.35,.5,'#2e3238',0,2.75,0);
    box(g,.7,1.1,.06,'#d9c9a6',0,1.0,1.22);return g;},
  villa(){const g=new THREE.Group();box(g,3.2,5.4,3.2,'#e6dccb',0,2.7,0);wins(g,3.2,5.4,3.2,.2,3,1.75);for(let f=0;f<3;f++)box(g,2.2,.12,.5,'#a3a8b0',0,.9+f*1.75,1.8);box(g,3.4,.3,3.4,'#9a8f80',0,5.55,0);return g;},
  aptL(){const g=new THREE.Group();box(g,5.2,8,4.6,'#eef0f2',0,4,0);wins(g,5.2,8,4.6,.3,5,1.5);box(g,5.4,.4,4.8,'#8a93a0',0,8.2,0);box(g,1.2,1.4,.2,'#6b7480',0,.7,2.4);return g;},
  aptH(){const g=new THREE.Group();box(g,5,18,4.4,'#e9ecef',0,9,0);wins(g,5,18,4.4,.4,12,1.45);box(g,5.2,.6,4.6,'#8a93a0',0,18.3,0);box(g,1.2,1.4,.2,'#6b7480',0,.7,2.3);return g;},
  conv(){const g=new THREE.Group();box(g,1.7,1.6,1.7,'#ffffff',0,.8,0);box(g,1.75,.3,1.75,'#1f8f5f',0,1.45,0);box(g,1.2,.8,.05,'#9ec7e8',0,.6,.87);return g;},
  cafe(){const g=new THREE.Group();box(g,1.7,1.7,1.5,'#c89b6d',0,.85,-.15);box(g,1.8,.15,.7,'#e8e1d5',0,1.5,.75);box(g,1.2,.8,.05,'#ffe3a8',0,.7,.62);cyl(g,.04,.04,1.1,'#666',.5,.55,1.3,5);
    const u=new THREE.Mesh(new THREE.ConeGeometry(.6,.3,8),M('#d6202b'));u.position.set(.5,1.2,1.3);g.add(u);return g;},
  rest(){const g=new THREE.Group();box(g,3.6,1.8,1.6,'#f1e6cf',0,.9,0);box(g,3.7,.35,.6,'#9b3b2a',0,1.55,.95);txtPlane(g,'식당',1.4,.35,'#9b3b2a','#fff',0,1.56,1.26);box(g,2.6,.8,.05,'#ffe3a8',0,.7,.81);return g;},
  pharm(){const g=new THREE.Group();box(g,1.7,1.7,1.7,'#ffffff',0,.85,0);box(g,.6,.18,.06,'#2fa84f',0,1.35,.88);box(g,.18,.6,.06,'#2fa84f',0,1.35,.88);box(g,1.1,.7,.05,'#9ec7e8',0,.55,.87);return g;},
  mall(){const g=new THREE.Group();box(g,3.4,6.4,3.4,'#cfd8e2',0,3.2,0);wins(g,3.4,6.4,3.4,.3,4,1.55);box(g,3.5,.4,3.5,'#5a6475',0,6.6,0);txtPlane(g,'상가',1.6,.45,'#d6202b','#fff',0,1.4,1.72);return g;},
  market(){const g=new THREE.Group();box(g,7.6,.12,5.6,'#cfc6b4',0,.06,0);const cols=['#d6202b','#2f6fd0','#f2a400','#2fa84f'];
    for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=-2.8+c*1.85,z=-1.8+r*1.8;box(g,1.5,.9,1.2,'#e8dcc2',x,.5,z);const t=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,1.5),M(cols[(r+c)%4]));t.position.set(x,1.25,z);t.rotation.x=.15;g.add(t);box(g,1.5,.36,.07,'#d9cbaa',x,1.13,z-.54);for(const q of[-.69,.69])box(g,.07,.22,.07,'#8a7a5c',x+q,1.04,z+.5);}   // 천막을 받치는 뒤판·앞기둥
    box(g,4,.5,.15,'#1a2b4c',0,2.2,2.7);txtPlane(g,'전통시장',3.6,.45,'#1a2b4c','#fff',0,2.2,2.79);cyl(g,.1,.1,2.2,'#1a2b4c',-2,1.1,2.7,6);cyl(g,.1,.1,2.2,'#1a2b4c',2,1.1,2.7,6);return g;},
  admin(){const g=new THREE.Group();box(g,5.4,3.4,3.2,'#f2efe8',0,1.7,0);wins(g,5.4,3.4,3.2,.2,2,1.6);box(g,5.6,.3,3.4,'#5f6b7a',0,3.55,0);txtPlane(g,'행정복지센터',3.4,.45,'#1a2b4c','#fff',0,2.9,1.62);
    cyl(g,.05,.05,4.5,'#999',2.4,2.25,1.9,6);box(g,.9,.6,.02,'#ffffff',2.85,4.1,1.9);return g;},
  police(){const g=new THREE.Group();box(g,5.4,3.2,3.2,'#ffffff',0,1.6,0);box(g,5.45,.6,3.25,'#1f4ea3',0,2.6,0);wins(g,5.4,1.6,3.2,.4,1,1.4);txtPlane(g,'경찰서',2.2,.45,'#1f4ea3','#fff',0,2.6,1.64);
    box(g,1.1,.8,1.2,'#1a2b4c',2,.4,2.3);box(g,.5,.15,.3,'#d6202b',1.85,.88,2.3);box(g,.5,.15,.3,'#2f6fd0',2.2,.88,2.3);return g;},
  fire(){const g=new THREE.Group();box(g,5.4,3.6,5,'#c9362f',0,1.8,0);for(const x of[-1.7,0,1.7])box(g,1.4,2.2,.06,'#e8e8e8',x,1.1,2.52);txtPlane(g,'119 소방서',3,.5,'#ffffff','#c9362f',0,3.05,2.53);
    box(g,1.2,6,1.2,'#b8302a',-2.2,3,-1.6);box(g,1.4,.3,1.4,'#7a1f1a',-2.2,6.1,-1.6);return g;},
  clinic(){const g=new THREE.Group();box(g,3.4,3,3.2,'#ffffff',0,1.5,0);wins(g,3.4,3,3.2,.2,2,1.4);txtPlane(g,'보건소',1.6,.42,'#2fa84f','#fff',0,1.6,1.64);   // 이름판은 1층과 2층 창문 사이 (2.7.7)
    box(g,3.5,.16,3.3,'#2fa84f',0,3.02,0);box(g,1.2,.92,.24,'#ffffff',0,3.55,1.3);for(const z of[1.3-.15,1.3+.15]){box(g,.82,.2,.07,'#2fa84f',0,3.57,z);box(g,.27,.62,.075,'#2fa84f',0,3.57,z);}   // 옥상 십자 간판 (앞뒤)
    box(g,1.06,1.22,.1,'#ffffff',0,.61,1.62);box(g,.9,1.12,.1,'#8fc3dd',0,.56,1.66);box(g,.04,1.12,.02,'#ffffff',0,.56,1.72);box(g,1.5,.09,.62,'#2fa84f',0,1.28,1.86);return g;},
  post(){const g=new THREE.Group();box(g,3.4,2.68,3.2,'#f2efe8',0,1.34,0);box(g,3.5,.5,3.3,'#e2571e',0,2.55,0);txtPlane(g,'우체국',1.8,.42,'#e2571e','#fff',0,2.55,1.67);wins(g,3.4,1.4,3.2,.3,1,1.2);
    box(g,1.1,1.5,.1,'#ffffff',-.55,.75,1.62);box(g,.94,1.4,.1,'#8fc3dd',-.55,.7,1.66);box(g,.04,1.4,.02,'#ffffff',-.55,.7,1.72);box(g,1.5,.09,.6,'#e2571e',-.55,1.58,1.86);   // 문·차양
    box(g,.5,.9,.4,'#d6202b',1.15,.45,1.95);box(g,.54,.07,.44,'#b3161f',1.15,.92,1.95);box(g,.34,.05,.02,'#3a1012',1.15,.72,2.16);box(g,.3,.16,.02,'#ffffff',1.15,.45,2.16);return g;},   // 우체통
  addr(){const g=new THREE.Group();box(g,1.86,.08,1.86,'#cfc6b4',0,.04,0);box(g,1.56,1.4,1.14,'#f6f6f2',0,.78,-.3);box(g,1.74,.16,1.5,'#1f4ea3',0,1.55,-.2);
    box(g,.86,.56,.04,'#2b5f8e',-.26,.86,.275);box(g,.78,.48,.04,'#9ec7e8',-.26,.86,.295);box(g,1.0,.06,.26,'#1f4ea3',-.26,.54,.4);   // 안내 창구
    box(g,.42,1.0,.04,'#2b5f8e',.5,.58,.275);box(g,.34,.94,.04,'#9ec7e8',.5,.56,.295);box(g,.04,.06,.03,'#f2c400',.4,.56,.33);   // 문
    for(const x of[-.55,.55])box(g,.07,.36,.07,'#8a96a6',x,1.78,.2);   // 지붕 위 도로명판 모양 간판 (앞뒤 글씨)
    const mt=ADDR_SIGN||(ADDR_SIGN=new THREE.MeshBasicMaterial({map:roadSignTex('도로명주소','B'),alphaTest:.5}));for(const[z,ry]of[[.245,0],[.155,Math.PI]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.76,.44),mt);m.position.set(0,2.06,z);m.rotation.y=ry;m.userData.flat=1;g.add(m);}
    return g;},
  daycare(){const g=new THREE.Group();box(g,3.4,2.4,3.2,'#ffe6a8',0,1.2,0);roof(g,4.2,4,1.3,0,2.4,0,'#f28c38');box(g,.8,1.2,.1,'#2f6fd0',0,.6,1.62);sph(g,.35,'#ff6f91',1.2,.35,2.1);sph(g,.3,'#5bb0e6',-1.2,.3,2.1);txtPlane(g,'어린이집',1.6,.35,'#ffffff','#f28c38',0,1.9,1.62);return g;},
  elem(){const g=new THREE.Group();box(g,11,4.4,4,'#e8d9b8',0,2.2,-1.8);wins(g,11,4.4,4,.2,3,1.4);box(g,2.4,6.6,2.4,'#e8d9b8',0,3.3,.6);box(g,1.1,1.1,.1,'#ffffff',0,5.6,1.82);
    box(g,11.6,.1,3.6,'#c9a26a',0,.05,2.1);txtPlane(g,'초등학교',2.2,.45,'#1a6b3a','#fff',0,4.4,1.82);return g;},
  middle(){return schoolAt(4,'#eef1ee','#5f8fb0','#1a2b4c','중학교');},
  parkS(){const g=new THREE.Group();box(g,3.8,.1,3.8,'#7fbf5f',0,.05,0);box(g,3.8,.11,.6,'#d9cfb8',0,.06,0);treeAt(g,-1.1,-1.1,1);treeAt(g,1.2,1.1,.9);box(g,1.2,.3,.4,'#8b6b4a',1,.3,-1);return g;},
  park(){const g=new THREE.Group();box(g,7.8,.12,7.8,'#7fbf5f',0,.06,0);box(g,7.8,.13,1,'#d9cfb8',0,.07,0);box(g,1,.13,7.8,'#d9cfb8',0,.07,0);
    for(const[a,b]of[[-2.6,-2.6],[2.6,-2.3],[-2.3,2.6],[2.8,2.5],[-3.2,.9],[3.3,-.9]])treeAt(g,a,b,1.1);cyl(g,.9,1,.4,'#b7b0a2',0,.2,0,16);const w=cyl(g,.75,.75,.1,'#6fb2e6',0,.42,0,16);return g;},
  play(){const g=new THREE.Group();box(g,3.8,.1,3.8,'#e8c98a',0,.05,0);box(g,.8,1.6,.8,'#f28c38',-1,.8,-.6);const sl=box(g,.6,.1,2,'#2f6fd0',-1,.85,.6);sl.rotation.x=-.55;
    for(const x of[.6,1.6])cyl(g,.05,.05,1.8,'#d6202b',x,.9,-.8,5);box(g,1.3,.08,.08,'#d6202b',1.1,1.8,-.8);box(g,.4,.06,.25,'#f2c400',1.1,.6,-.8);sph(g,.25,'#ff6f91',1,.25,1);return g;},
  pavil(){const g=new THREE.Group();box(g,1.6,.25,1.6,'#b9ae96',0,.12,0);for(const[x,z]of[[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])cyl(g,.08,.08,1.4,'#8a3b2b',x,.95,z,6);
    roof(g,2.4,2.4,.8,0,1.65,0,'#3b3f46');return g;},
  field(){const g=new THREE.Group();box(g,9.6,.08,7.6,'#c98a5a',0,.04,0);box(g,7.6,.09,5.4,'#6fbf55',0,.05,0);for(const x of[-3.2,3.2])box(g,.1,1.2,1.6,'#ffffff',x,.6,0);return g;},
  tree(){const g=new THREE.Group();treeAt(g,0,0,1.15,['#3f8f3f','#4f9e45','#357d3a'][Math.floor(Math.random()*3)]);return g;},
  flower(){const g=new THREE.Group();box(g,1.6,.15,1.6,'#6a4a32',0,.08,0);const cs=['#ff6f91','#f2c400','#ffffff','#b57edc'];for(let n=0;n<14;n++)sph(g,.13,cs[n%4],(Math.random()-.5)*1.3,.25,(Math.random()-.5)*1.3);return g;},
  bench(){const g=new THREE.Group();box(g,1.3,.1,.4,'#8b6b4a',0,.45,0);box(g,1.3,.4,.08,'#8b6b4a',0,.7,-.18);for(const x of[-.55,.55])box(g,.08,.45,.4,'#555',x,.22,0);return g;}
};
function getModel(k){
  if(glbCache[k]){const g=glbCache[k].scene.clone(true);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;});
    if(glbCache[k].animations.length){g.userData.mixer=new THREE.AnimationMixer(g);g.userData.clips=glbCache[k].animations;}return g;}
  return CH[k]?makeKid(k):MAKE[k]();}

// ── 7. 도청 ──
// 3.1.0 : 고품질 시설 그림을 받았는지 (못 받았으면 모두 예전 시설)
const MINI_ON=!!(window.MINI_IMG&&MINI_IMG.bin&&MINI_IMG.town)&&new URLSearchParams(location.search).get('home')!=='old';
const dc=new THREE.Group();
// 2.3.0 — Korean civic landmark, tiled stepped roofs, central courtyard and colonnade.
if(PLACE!=='docheong')civicHall(dc,GP);else{   // 2.8.0 : 다른 맵은 시청·군청 (12_cityhall.js)
box(dc,43,.6,22,'#c4b9a7',0,.3,0);
for(const [x,z,w,d,h] of [[0,-2,19,11,6.2],[-15,-1,11,10,4.2],[15,-1,11,10,4.2]]){
 box(dc,w,h,d,'#ede6d7',x,.6+h/2,z);
 for(let f=0;f<Math.floor(h/1.55);f++){let y=1.35+f*1.55;for(let side of [-1,1])for(let k=-Math.floor(w/3);k<=Math.floor(w/3);k++){box(dc,1.15,.90,.08,'#527b91',x+k*1.4,y,z+side*(d/2+.05));}
 box(dc,w+.16,.16,d+.16,'#c4ac93',x,y+.65,z);}
 box(dc,w+.8,.30,d+.8,'#435c69',x,h+.74,z);roof(dc,w+1.8,d+1.6,2.0,x,h+.89,z,'#475967');
 box(dc,w*.54,.25,d*.53,'#435c69',x,h+2.85,z);
 for(const k of [-1,1]){box(dc,.22,h*.8,.28,'#e0cfb4',x+k*w*.38,h*.47+.6,z+d/2+.13);}
}
for(const x of [-5,-2.5,0,2.5,5])cyl(dc,.28,.36,3.8,'#e4dac9',x,2.45,4.8,8);
box(dc,13,.32,2.1,'#425d6b',0,4.43,5.1);roof(dc,13.8,3.0,1.1,0,4.61,5.1,'#526777');
box(dc,8,.22,4.5,'#c3b7a0',0,.72,8);txtPlane(dc,'경상북도청',5.8,1,'#244c69','#fff',0,5.7,3.65);
box(dc,40,.20,13,'#bcbbae',0,.12,14);
for(const x of [-16,16]){treeAt(dc,x,15,1.6,'#698c65');treeAt(dc,x,9,1.25,'#78986a');}
// 도청 중앙 광장: 분수 없음.
}
const [du,dv]=pixOf(DOCHEONG.lat,DOCHEONG.lon),[dX,dZ]=fromPix(du,dv);
dc.position.set(dX,groundAt(dX,dZ)+.2,dZ);scene.add(dc);
const pad=new THREE.Mesh(new THREE.CylinderGeometry(26,30,4,40),M('#c9c4b2'));pad.position.set(dX,dc.position.y-2.05,dZ+3);pad.receiveShadow=true;scene.add(pad);
const nearDocheong=(x,z)=>Math.hypot(x-dX,z-(dZ+3))<32;

// ── 8. 캐릭터 고르기 ──
const cards=document.getElementById('cards'); // 2.5.1 스프라이트 선택 카드는 79_native222에서 준비
let hero=null,follow=true;const bFollow=document.getElementById('bFollow');
function choose(k){const p=hero?hero.position.clone():null,r=hero?hero.rotation.y:Math.PI;if(hero)scene.remove(hero);
  hero=getModel(k);scene.add(hero);if(p)hero.position.copy(p);else hero.position.set(dX+12,0,dZ+64);
  hero.rotation.y=r;hero.position.y=groundAt(hero.position.x,hero.position.z);document.getElementById('pick').style.display='none';
  toast(`${CH[k].name}와(과) 함께 꾸며요!`);try{localStorage.setItem('grow_hero',k);}catch(e){}follow=true;bFollow.classList.add('on');}
document.getElementById('bWant').onclick=()=>{if(sel&&sel.wants){closeInfo();return;}stopAll();showInfo({wants:1});};
document.getElementById('bWho').onclick=()=>document.getElementById('pick').style.display='flex';
let tT;function toast(t){const e=document.getElementById('toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),2000);}   // 0.9.2 : 켜고 끌 때 상자를 없애지 않음 (엣지에서 흰 조각이 남던 것)

// ── 6-2. 새 시설 모양 (0.4 · 임시 · 앞쪽 = +z) ──
function carAt(g,x,z,ry,c){const k=new THREE.Group();box(k,.9,.45,1.7,c,0,.35,0);box(k,.8,.35,.9,'#cfe3f2',0,.75,-.1);
  for(const[a,b]of[[-.42,.55],[.42,.55],[-.42,-.55],[.42,-.55]])cyl(k,.17,.17,.12,'#222',a,.17,b,8).rotation.z=Math.PI/2;k.position.set(x,0,z);k.rotation.y=ry;g.add(k);return k;}
function makeBus(c='#2f9a6a'){const g=new THREE.Group();box(g,1.2,1.25,3.4,c,0,.85,0);box(g,1.26,.45,2.9,'#cfe3f2',0,1.15,-.1);box(g,1.0,.35,.06,'#1a2b4c',0,1.35,1.71);
  for(const[a,b]of[[-.6,1.1],[.6,1.1],[-.6,-1.1],[.6,-1.1]])cyl(g,.25,.25,.16,'#222',a,.25,b,10).rotation.z=Math.PI/2;return g;}
Object.assign(MAKE,{
  busstop(){const g=new THREE.Group();for(const x of[-.7,.7])cyl(g,.05,.05,1.6,'#5a6270',x,.8,-.4,6);box(g,1.8,.08,.9,'#1f4ea3',0,1.62,-.2);box(g,1.6,1.1,.05,'#cfe3f2',0,.85,-.62);box(g,1.2,.08,.35,'#8b6b4a',0,.45,-.35);
    cyl(g,.04,.04,1.94,'#8a96a6',.72,.97,.6,6);signBoard(g,'버스',.5,.3,'#2f6fd0','#fff',.72,2.08,.635,1);return g;},
  busdepot(){const g=new THREE.Group();box(g,7.8,.1,5.8,'#9a9ea6',0,.05,0);box(g,7.6,2.6,2.2,'#e0ddd5',0,1.3,-1.76);for(const x of[-2.5,0,2.5])box(g,2,1.9,.06,'#5a6270',x,.95,-.68);
    txtPlane(g,'버스 차고지',2.6,.45,'#2f9a6a','#fff',0,2.3,-.66);const b1=makeBus();b1.position.set(-2.2,.1,1.3);g.add(b1);const b2=makeBus('#2f6fd0');b2.position.set(0,.1,1.3);g.add(b2);return g;},
  parking(){const g=new THREE.Group();box(g,5.8,.1,3.8,'#55595f',0,.05,0);for(let k=-2;k<=2;k++)box(g,.06,.02,1.4,'#ffffff',k*1.2,.11,-1);cyl(g,.04,.04,.92,'#888',2.55,.46,1.7,5);signBoard(g,'P',.6,.6,'#2f6fd0','#fff',2.55,1.2,1.735,1);
    carAt(g,-1.8,-1,0,'#d6202b');carAt(g,.6,-1,0,'#f2f2f2');carAt(g,1.8,-1,0,'#2f6fd0');return g;},
  gas(){const g=new THREE.Group();box(g,5.8,.1,3.8,'#9a9ea6',0,.05,0);for(const[x,z]of[[-1.8,-.2],[1.8,-.2],[-1.8,1.4],[1.8,1.4]])cyl(g,.1,.1,2.2,'#e8e8e8',x,1.1,z,6);box(g,4.6,.3,2.6,'#f2f2f2',0,2.3,.6);box(g,4.68,.12,2.68,'#d6202b',0,2.2,.6);
    for(const x of[-.8,.8])box(g,.4,.9,.3,'#f2c400',x,.5,.6);box(g,2.4,1.6,1.2,'#f1ead9',0,.8,-1.26);txtPlane(g,'주유소',1.6,.35,'#d6202b','#fff',0,2.3,1.97);return g;},
  evcharge(){const g=new THREE.Group();box(g,3.8,.1,1.8,'#9a9ea6',0,.05,0);for(const x of[-1,1]){box(g,.3,1,.25,'#2fa84f',x,.55,-.6);box(g,.22,.2,.02,'#cfe3f2',x,.85,-.47);}carAt(g,-1,.25,0,'#f2f2f2');for(const x of[.55,1.45])box(g,.06,1.1,.06,'#7d8a92',x,.62,-.6);signBoard(g,'전기차 충전',1.4,.3,'#2fa84f','#fff',1,1.32,-.565,1);return g;},
  terminal(){const g=new THREE.Group();box(g,9.8,.1,5.8,'#9a9ea6',0,.05,0);box(g,9,2.8,2.4,'#e8e6e0',0,1.4,-1.6);box(g,8.6,1.6,.06,'#9ec7e8',0,1.1,-.38);box(g,9.4,.25,2.8,'#5a6475',0,2.95,-1.6);
    txtPlane(g,'시외버스터미널',3.6,.45,'#1a2b4c','#fff',0,2.45,-.36);box(g,8,.12,1.6,'#d3cdc2',0,2,.9);for(const x of[-3.6,0,3.6])cyl(g,.08,.08,2,'#888',x,1,1.6,6);const b=makeBus('#2f6fd0');b.rotation.y=Math.PI/2;b.position.set(-1,.1,.72);g.add(b);return g;},
  bank(){const g=new THREE.Group();box(g,3.4,3.2,3.2,'#d9d3c7',0,1.6,0);wins(g,3.4,3.2,3.2,.3,2,1.4);box(g,3.5,.3,3.3,'#7a7468',0,3.35,0);txtPlane(g,'은행',1.4,.4,'#1a6b5a','#fff',0,2.6,1.62);box(g,1,1.2,.06,'#9ec7e8',0,.6,1.62);return g;},
  mart(){const g=new THREE.Group();box(g,7.6,2.8,4.6,'#f1ead9',0,1.4,-.4);box(g,7.7,.5,4.7,'#2fa84f',0,2.6,-.4);box(g,5,1.2,.06,'#9ec7e8',0,.7,1.86);txtPlane(g,'새싹마트',2.6,.45,'#2fa84f','#fff',0,2.6,1.87);
    for(const x of[-3,-2.2])box(g,.6,.6,.8,'#c0c4ca',x,.3,2.4);return g;},
  hair(){const g=new THREE.Group();box(g,1.7,1.7,1.7,'#f4f0ea',0,.85,0);box(g,1.2,.8,.05,'#9ec7e8',0,.6,.87);cyl(g,.08,.08,.7,'#ffffff',.7,1.1,.9,8);box(g,.04,.7,.04,'#d6202b',.7,1.1,.99);box(g,.04,.7,.04,'#2f6fd0',.62,1.1,.99);
    txtPlane(g,'미용실',1.1,.28,'#7a4ea8','#fff',0,1.4,.87);return g;},
  hotel(){const g=new THREE.Group();box(g,7.6,.5,5.4,'#b9ae96',0,.25,0);box(g,6.6,2.2,4.2,'#f3eee2',0,1.6,0);for(let x=-3;x<=3;x+=1.5)box(g,.22,2.2,.22,'#7a4e2c',x,1.6,2.1);
    const r=new THREE.Mesh(new THREE.BoxGeometry(8,.6,5.8),M('#3b3f46'));r.position.y=2.95;r.castShadow=true;g.add(r);box(g,6,.5,1.2,'#2e3238',0,3.45,0);txtPlane(g,'한옥호텔',2,.4,'#7a4e2c','#fff',0,2.3,2.15);return g;},
  officetel(){const g=new THREE.Group();box(g,5,14,5,'#c9d3de',0,7,0);wins(g,5,14,5,.4,9,1.5);box(g,5.2,.5,5.2,'#5a6475',0,14.25,0);box(g,5.1,1.3,5.1,'#8a93a0',0,.65,0);txtPlane(g,'오피스텔',1.8,.4,'#1a2b4c','#fff',0,1.6,2.56);return g;},
  council(){const g=new THREE.Group();box(g,9.6,.6,7.6,'#d9d2c3',0,.3,0);box(g,8,3.6,5,'#f2efe8',0,2.4,-.6);for(let x=-3;x<=3;x+=1.2)cyl(g,.22,.22,3.4,'#ffffff',x,2.3,2.3,10);box(g,8.4,.5,1.4,'#e4e0d6',0,4.2,2.2);
    roof(g,9,6.4,1.6,0,4.3,-.3,'#5f6b7a');txtPlane(g,'도의회',2,.45,'#1a2b4c','#fff',0,3.6,2.95);return g;},
  hospital(){const g=new THREE.Group();box(g,7.4,6,4.6,'#ffffff',0,3,-.4);wins(g,7.4,6,4.6,.3,4,1.4);box(g,1.4,.4,.06,'#d6202b',0,5.2,1.91);box(g,.4,1.4,.06,'#d6202b',0,5.2,1.91);txtPlane(g,'병원',1.4,.4,'#d6202b','#fff',0,1.2,1.92);
    box(g,2.4,.2,1.2,'#e8e8e8',0,1.9,2.4);for(const x of[-1,1])cyl(g,.06,.06,1.9,'#aaa',x,.95,2.9,6);return g;},
  library(){const g=new THREE.Group();box(g,5.4,3.2,5,'#b5654a',0,1.6,0);wins(g,5.4,3.2,5,.3,2,1.4);box(g,5.6,.35,5.2,'#5a4632',0,3.35,0);txtPlane(g,'도서관',1.8,.4,'#5a4632','#fff',0,2.7,2.52);box(g,1.2,1.3,.06,'#9ec7e8',0,.65,2.52);return g;},
  welfare(){const g=new THREE.Group();box(g,5.4,3.6,4.6,'#f1ead9',0,1.8,-.3);wins(g,5.4,3.6,4.6,.3,2,1.45,-.3);box(g,5.6,.35,4.8,'#c98a5a',0,3.75,-.3);txtPlane(g,'사회복지관',2.4,.44,'#c98a5a','#fff',0,3.2,2.04);
    box(g,1.4,1.36,.1,'#ffffff',0,.68,2.03);box(g,1.24,1.26,.1,'#8fc3dd',0,.63,2.07);box(g,.05,1.26,.02,'#ffffff',0,.63,2.13);box(g,2,.1,.78,'#c98a5a',0,1.46,2.36);for(const x of[-.9,.9])box(g,.08,1.4,.08,'#ffffff',x,.7,2.66);return g;},   // 이름판은 창문 위 · 현관
  kinder(){const g=new THREE.Group();box(g,3.4,2.2,3.2,'#cfe8b0',0,1.1,0);roof(g,4.2,4,1.2,0,2.2,0,'#e65a5a');box(g,.8,1.1,.1,'#f2c400',0,.55,1.62);sph(g,.3,'#5bb0e6',1.2,.3,2.1);txtPlane(g,'유치원',1.4,.35,'#ffffff','#e65a5a',0,1.75,1.62);return g;},
  high(){return schoolAt(4,'#f3ead9','#a8604c','#5a2b2b','고등학교',1);},
  pond(){const g=new THREE.Group();const rim=new THREE.Mesh(new THREE.CylinderGeometry(3.7,3.8,.3,28),M('#b9b4a6'));rim.position.y=.1;rim.receiveShadow=true;g.add(rim);
    const w=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.3,.32,28),new THREE.MeshStandardMaterial({color:'#4f8fc4',roughness:.2,metalness:.1}));w.position.y=.12;g.add(w);
    for(const[a,b]of[[-3.2,-3.2],[3.3,-3],[3.2,3.3]])treeAt(g,a,b,.9);box(g,.7,.1,2.9,'#8b6b4a',0,.42,2.45);for(const z of[1.15,2.3])for(const x of[-.27,.27])box(g,.08,.36,.08,'#6e5236',x,.24,z);for(const x of[-.3,.3])box(g,.05,.05,2.3,'#a58462',x,.72,2.05);for(const z of[1.0,2.05,3.1])for(const x of[-.3,.3])box(g,.05,.28,.05,'#a58462',x,.58,z);return g;},
  tennis(){const g=new THREE.Group();box(g,5.8,.08,3.8,'#2f7d6a',0,.04,0);box(g,5,.09,3,'#3f9a7a',0,.05,0);for(const z of[-1.5,1.5])box(g,5,.02,.05,'#ffffff',0,.1,z);for(const x of[-2.5,2.5])box(g,.05,.02,3,'#ffffff',x,.1,0);
    box(g,.04,.42,3.2,'#eeeeee',0,.32,0);for(const z of[-1.62,1.62])box(g,.09,.6,.09,'#46565b',0,.34,z);for(const x of[-1.25,1.25])box(g,.05,.02,2.2,'#ffffff',x,.105,0);for(const z of[-1.1,1.1])box(g,5,.02,.05,'#ffffff',0,.105,z);box(g,2.5,.02,.05,'#ffffff',0,.105,0);return g;},
  jokgu(){const g=new THREE.Group();box(g,3.8,.08,3.8,'#c98a5a',0,.04,0);for(const z of[-1.5,1.5])box(g,3.2,.02,.05,'#ffffff',0,.1,z);box(g,.04,.32,3.2,'#eeeeee',0,.3,0);for(const z of[-1.62,1.62])box(g,.09,.5,.09,'#46565b',0,.3,z);for(const x of[-1.6,1.6])box(g,.05,.02,3,'#ffffff',x,.1,0);return g;},
  hall(){const g=new THREE.Group();box(g,7.6,.4,5.6,'#d9d2c3',0,.2,0);box(g,6.4,3,4,'#e8e1d5',0,1.9,-.4);
    const r=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,6.6,24,1,false,0,Math.PI),M('#7a8fa6'));r.rotation.z=Math.PI/2;r.rotation.y=Math.PI/2;r.position.set(0,3.4,-.4);r.castShadow=true;g.add(r);
    box(g,4,1.6,.06,'#9ec7e8',0,1.2,1.62);txtPlane(g,'공연장',1.6,.4,'#7a8fa6','#fff',0,2.8,1.62);return g;},
  forest(){const g=new THREE.Group();box(g,5.8,.08,5.8,'#5f9a4a',0,.04,0);const C=['#3f8f3f','#357d3a','#4f9e45'];
    for(let k=0;k<9;k++)treeAt(g,-2+(k%3)*2+((k*37)%7-3)*.1,-2+Math.floor(k/3)*2+((k*53)%7-3)*.1,1+(k%4)*.12,C[k%3]);return g;}
});
