// 내 땅 키우기 · 모양 · 꼬마 캐릭터 · 시설 모양 · 도청 · 캐릭터 고르기 (4~8)
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀

// ── 4. 모양 도구 ──
const Mc={};const M=(c,o)=>{if(!o){if(!Mc[c])Mc[c]=new THREE.MeshStandardMaterial({color:c,roughness:.85});return Mc[c];}return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));};
function box(g,w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;}
function roof(g,w,d,h,x,y,z,c='#3d434c'){const gg=new THREE.ConeGeometry(1,1,4,1);gg.rotateY(Math.PI/4);const m=new THREE.Mesh(gg,M(c));m.scale.set(w*.72,h,d*.72);m.position.set(x,y+h/2,z);m.castShadow=true;g.add(m);return m;}
function sph(g,r,c,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),M(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m;}
function cyl(g,r1,r2,h,c,x,y,z,s=12){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),M(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;}
function treeAt(g,x,z,s=1,c='#3f8f3f'){cyl(g,.15*s,.2*s,1.1*s,'#7a5a3a',x,.55*s,z,6);sph(g,.85*s,c,x,1.6*s,z);}
function txtPlane(g,t,w,h,bg,fg,x,y,z,ry=0){const cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);const c=cv.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height);c.fillStyle=fg;c.font=`bold ${Math.round(cv.height*.55)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,128,cv.height/2+2);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m;}
const winM=new THREE.MeshStandardMaterial({color:'#7fa6c9',roughness:.3,emissive:'#000000'});   // 밤에 창문 불
function wins(g,w,h,d,y0,floors,fh){for(let f=0;f<floors;f++){const m=new THREE.Mesh(new THREE.BoxGeometry(w*.86,fh*.42,d+.04),winM);m.position.set(0,y0+f*fh+fh*.5,0);g.add(m);}}

// 표지판 그림
function signCanvas(k){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.textAlign='center';
  if(k==='juso'){g.fillStyle='#1f4ea3';g.fillRect(8,8,112,112);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(16,16,96,96);g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText('455',64,78);}
  if(k==='myeong'){g.fillStyle='#1f4ea3';g.beginPath();g.moveTo(2,64);g.lineTo(22,32);g.lineTo(106,32);g.lineTo(126,64);g.lineTo(106,96);g.lineTo(22,96);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText('도청대로',64,72);}
  if(k==='jijeom'){g.fillStyle='#f2c400';g.fillRect(10,10,108,108);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(13,13,102,102);g.fillStyle='#111';g.font='bold 19px sans-serif';g.fillText('다마',64,56);g.fillText('1234 5678',64,84);}
  return cv;}
const SIGN={juso:signCanvas('juso'),myeong:signCanvas('myeong'),jijeom:signCanvas('jijeom')};
function roadSignTex(name,sub){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const g=cv.getContext('2d');
  g.fillStyle='#1f4ea3';g.beginPath();g.moveTo(4,64);g.lineTo(44,8);g.lineTo(468,8);g.lineTo(508,64);g.lineTo(468,120);g.lineTo(44,120);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=5;g.stroke();
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let fs=62;g.font=`bold ${fs}px sans-serif`;const mx=sub?300:400,cx0=sub?205:256;while(g.measureText(name).width>mx&&fs>24){fs-=4;g.font=`bold ${fs}px sans-serif`;}g.fillText(name,cx0,68);
  if(sub){g.font='bold 40px sans-serif';g.fillText(sub,420,70);g.fillRect(372,30,3,68);}
  return new THREE.CanvasTexture(cv);}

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
    for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=-2.8+c*1.85,z=-1.8+r*1.8;box(g,1.5,.9,1.2,'#e8dcc2',x,.5,z);const t=new THREE.Mesh(new THREE.BoxGeometry(1.7,.12,1.5),M(cols[(r+c)%4]));t.position.set(x,1.25,z);t.rotation.x=.15;g.add(t);}
    box(g,4,.5,.15,'#1a2b4c',0,2.2,2.7);txtPlane(g,'전통시장',3.6,.45,'#1a2b4c','#fff',0,2.2,2.79);cyl(g,.1,.1,2.2,'#1a2b4c',-2,1.1,2.7,6);cyl(g,.1,.1,2.2,'#1a2b4c',2,1.1,2.7,6);return g;},
  admin(){const g=new THREE.Group();box(g,5.4,3.4,3.2,'#f2efe8',0,1.7,0);wins(g,5.4,3.4,3.2,.2,2,1.6);box(g,5.6,.3,3.4,'#5f6b7a',0,3.55,0);txtPlane(g,'행정복지센터',3.4,.45,'#1a2b4c','#fff',0,2.9,1.62);
    cyl(g,.05,.05,4.5,'#999',2.4,2.25,1.9,6);box(g,.9,.6,.02,'#ffffff',2.85,4.1,1.9);return g;},
  police(){const g=new THREE.Group();box(g,5.4,3.2,3.2,'#ffffff',0,1.6,0);box(g,5.45,.6,3.25,'#1f4ea3',0,2.6,0);wins(g,5.4,1.6,3.2,.4,1,1.4);txtPlane(g,'경찰서',2.2,.45,'#1f4ea3','#fff',0,2.6,1.64);
    box(g,1.1,.8,1.2,'#1a2b4c',2,.4,2.3);box(g,.5,.15,.3,'#d6202b',1.85,.88,2.3);box(g,.5,.15,.3,'#2f6fd0',2.2,.88,2.3);return g;},
  fire(){const g=new THREE.Group();box(g,5.4,3.6,5,'#c9362f',0,1.8,0);for(const x of[-1.7,0,1.7])box(g,1.4,2.2,.06,'#e8e8e8',x,1.1,2.52);txtPlane(g,'119 소방서',3,.5,'#ffffff','#c9362f',0,3.05,2.53);
    box(g,1.2,6,1.2,'#b8302a',-2.2,3,-1.6);box(g,1.4,.3,1.4,'#7a1f1a',-2.2,6.1,-1.6);return g;},
  clinic(){const g=new THREE.Group();box(g,3.4,3,3.2,'#ffffff',0,1.5,0);wins(g,3.4,3,3.2,.2,2,1.4);box(g,1,.3,.06,'#2fa84f',0,2.4,1.62);box(g,.3,1,.06,'#2fa84f',0,2.4,1.62);txtPlane(g,'보건소',1.6,.38,'#2fa84f','#fff',0,.9,1.62);return g;},
  post(){const g=new THREE.Group();box(g,3.4,2.8,3.2,'#f2efe8',0,1.4,0);box(g,3.45,.5,3.25,'#e2571e',0,2.55,0);txtPlane(g,'우체국',1.8,.42,'#e2571e','#fff',0,2.55,1.64);box(g,.5,.9,.4,'#d6202b',1.3,.45,2.1);wins(g,3.4,1.4,3.2,.3,1,1.2);return g;},
  addr(){const g=new THREE.Group();box(g,1.6,1.8,1.5,'#f6f6f2',0,.9,0);cyl(g,.06,.06,3.2,'#8a96a6',.55,1.6,.6,6);
    const s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.45),new THREE.MeshBasicMaterial({map:roadSignTex('도로명주소'),side:THREE.DoubleSide}));s.position.set(.55,3.0,.62);g.add(s);box(g,1.65,.2,1.55,'#1f4ea3',0,1.85,0);return g;},
  daycare(){const g=new THREE.Group();box(g,3.4,2.4,3.2,'#ffe6a8',0,1.2,0);roof(g,4.2,4,1.3,0,2.4,0,'#f28c38');box(g,.8,1.2,.1,'#2f6fd0',0,.6,1.62);sph(g,.35,'#ff6f91',1.2,.35,2.1);sph(g,.3,'#5bb0e6',-1.2,.3,2.1);txtPlane(g,'어린이집',1.6,.35,'#ffffff','#f28c38',0,1.9,1.62);return g;},
  elem(){const g=new THREE.Group();box(g,11,4.4,4,'#e8d9b8',0,2.2,-1.8);wins(g,11,4.4,4,.2,3,1.4);box(g,2.4,6.6,2.4,'#e8d9b8',0,3.3,.6);box(g,1.1,1.1,.1,'#ffffff',0,5.6,1.82);
    box(g,11.6,.1,3.6,'#c9a26a',0,.05,2.1);txtPlane(g,'초등학교',2.2,.45,'#1a6b3a','#fff',0,4.4,1.82);return g;},
  middle(){const g=new THREE.Group();box(g,11,5.6,4,'#d6dde6',0,2.8,-1.8);wins(g,11,5.6,4,.2,4,1.35);box(g,2.4,7.6,2.4,'#c3ccd8',0,3.8,.6);box(g,1.1,1.1,.1,'#ffffff',0,6.6,1.82);
    box(g,11.6,.1,3.6,'#b88c5a',0,.05,2.1);txtPlane(g,'중학교',2,.45,'#1a2b4c','#fff',0,5.3,1.82);return g;},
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
const dc=new THREE.Group();
box(dc,34,1.2,16,'#d9d2c3',0,.6,0);box(dc,26,3.2,9,'#f2efe8',0,2.8,0);roof(dc,30,12,3.2,0,4.4,0);
box(dc,9,2.6,7,'#f2efe8',-17,2.5,2);roof(dc,11,9,2.4,-17,3.8,2);box(dc,9,2.6,7,'#f2efe8',17,2.5,2);roof(dc,11,9,2.4,17,3.8,2);box(dc,40,.2,12,'#b9b4a6',0,.1,14);
const [du,dv]=pixOf(DOCHEONG.lat,DOCHEONG.lon),[dX,dZ]=fromPix(du,dv);
dc.position.set(dX,groundAt(dX,dZ)+.2,dZ);scene.add(dc);
const pad=new THREE.Mesh(new THREE.CylinderGeometry(26,30,4,40),M('#c9c4b2'));pad.position.set(dX,dc.position.y-2.05,dZ+3);pad.receiveShadow=true;scene.add(pad);
const nearDocheong=(x,z)=>Math.hypot(x-dX,z-(dZ+3))<32;

// ── 8. 캐릭터 고르기 ──
const shot=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});shot.setSize(256,256);
const sScene=new THREE.Scene();sScene.add(new THREE.HemisphereLight('#ffffff','#999999',.9),new THREE.DirectionalLight('#ffffff',.6));
const sCam=new THREE.PerspectiveCamera(30,1,.1,100);sCam.position.set(2.2,3.6,9.5);sCam.lookAt(0,2.4,0);
const cards=document.getElementById('cards');
for(const k in CH){const m=getModel(k);m.rotation.y=-.35;sScene.add(m);shot.render(sScene,sCam);const url=shot.domElement.toDataURL();sScene.remove(m);
  const c=document.createElement('div');c.className='card';c.innerHTML=`<img src="${url}" alt=""><b>${CH[k].name}</b><span>${CH[k].desc}</span>`;c.onclick=()=>choose(k);cards.appendChild(c);}
let hero=null,follow=true;const bFollow=document.getElementById('bFollow');
function choose(k){const p=hero?hero.position.clone():null,r=hero?hero.rotation.y:Math.PI;if(hero)scene.remove(hero);
  hero=getModel(k);scene.add(hero);if(p)hero.position.copy(p);else hero.position.set(dX+12,0,dZ+64);
  hero.rotation.y=r;hero.position.y=groundAt(hero.position.x,hero.position.z);document.getElementById('pick').style.display='none';
  toast(`${CH[k].name}와(과) 함께 꾸며요!`);try{localStorage.setItem('grow_hero',k);}catch(e){}follow=true;bFollow.classList.add('on');}
document.getElementById('bWant').onclick=()=>{if(sel&&sel.wants){closeInfo();return;}stopAll();showInfo({wants:1});};
document.getElementById('bWho').onclick=()=>document.getElementById('pick').style.display='flex';
let tT;function toast(t){const e=document.getElementById('toast');e.textContent=t;e.style.display='block';clearTimeout(tT);tT=setTimeout(()=>e.style.display='none',2000);}
