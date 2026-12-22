// ════════════════════════════════════════════════════════════════
// 12. 시청 · 군청 (2.8.0) — 도청신도시가 아닌 맵의 가운데 건물
//   터(43×22 받침 · 앞마당)는 도청과 같은 크기라서 광장·분수·산책하는 사람이 그대로 어울림
//   시청 : 유리 본관 + 민원동 + 의회동 · 군청 : 벽돌 받침에 지붕 얹은 4층 + 시계 있는 가운데 문간 · 지붕·띠 색은 곳마다 다름
// ════════════════════════════════════════════════════════════════
const HALL_TONE=[['#2f6f78','#8fc3c4'],['#7a4b3a','#d9a07c'],['#3f5a86','#9db6da'],['#4d7350','#a9c99a'],['#6b4a72','#c3a4cb'],['#8a5a2c','#e0bb84']];
function civicFlag(g,x,z,col,w=1.5){cyl(g,.07,.1,7.2,'#c9ced2',x,3.8,z,8);sph(g,.15,'#e6c26a',x,7.45,z);if(col==='kr'){const m=new THREE.Mesh(new THREE.PlaneGeometry(w*1.12,w*.747),krFlagMat());m.position.set(x+w*.6,6.75,z);g.add(m);}else{box(g,w,w*.64,.04,'#ffffff',x+w*.54,6.78,z);box(g,w*.42,w*.3,.06,col,x+w*.54,6.78,z);}}
// 태극기 : 가로 3 · 세로 2 · 태극 지름 = 세로의 1/2 · 건(왼쪽 위) 곤(오른쪽 아래) 감(오른쪽 위) 리(왼쪽 아래)
let _krM=null;function krFlagMat(){if(_krM)return _krM;const W=384,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=H/4,a=Math.atan2(H,W);g.fillStyle='#fff';g.fillRect(0,0,W,H);
  g.save();g.translate(W/2,H/2);g.rotate(a);g.fillStyle='#0047a0';g.beginPath();g.arc(0,0,R,0,7);g.fill();g.fillStyle='#cd2e3a';g.beginPath();g.arc(0,0,R,Math.PI,0);g.fill();g.beginPath();g.arc(-R/2,0,R/2,0,7);g.fill();g.fillStyle='#0047a0';g.beginPath();g.arc(R/2,0,R/2,0,7);g.fill();g.restore();
  // 괘 : 가운데에서 태극 반지름 + 태극 지름의 1/4 밖 · 길이 = 지름의 1/2 · 막대 폭 = 지름의 1/12 · 사이 = 1/24
  const D=2*R,L=D/2,T=D/12,S=D/24,bars={'건':[1,1,1],'곤':[0,0,0],'감':[0,1,0],'리':[1,0,1]};
  for(const[n,sx,sy]of[['건',-1,-1],['곤',1,1],['감',1,-1],['리',-1,1]]){const th=Math.atan2(sy*H,sx*W),d=R+D/4;g.save();g.translate(W/2+Math.cos(th)*d,H/2+Math.sin(th)*d);g.rotate(th);g.fillStyle='#000';bars[n].forEach((f,i)=>{const x=i*(T+S);if(f)g.fillRect(x,-L/2,T,L);else{g.fillRect(x,-L/2,T,L/2-S/2);g.fillRect(x,S/2,T,L/2-S/2);}});g.restore();}
  g.strokeStyle='#d8d8d4';g.lineWidth=2;g.strokeRect(1,1,W-2,H-2);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return _krM=new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:'#f4f4f4'});}
// 창 한 줄 : 밤에 불이 켜지는 창 + 세로 살
function hallGlass(g,w,h,x,y,z,floors,n,post='#f1ebdf',ry=0){const o=new THREE.Group();o.position.set(x,y,z);o.rotation.y=ry;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.1),winM);m.position.set(0,h/2,0);o.add(m);
  for(let f=1;f<floors;f++)box(o,w+.04,h/floors*.2,.2,post,0,h*f/floors,.02);for(let k=0;k<=n;k++)box(o,.13,h,.22,post,-w/2+w*k/n,h/2,.03);g.add(o);}
function civicHall(g,P){const n=GROW.list.indexOf(P),T=HALL_TONE[n%HALL_TONE.length],s=n%4<2?1:-1,city=/시$/.test(P.n),stone='#f1eadc',cap='#d9cdb6';
  box(g,43,.6,22,'#c4b9a7',0,.3,0);
  if(city){
    // 본관 9층 : 돌 옆벽 + 앞뒤 유리 · 옥상 띠
    const tx=-4.2*s;box(g,15.4,15.6,8.4,stone,tx,8.4,-2.3);for(const q of[1,-1])hallGlass(g,12.9,13.7,tx,1.5,-2.3+q*4.24,9,9,'#f6f1e6',q>0?0:Math.PI);
    box(g,15.9,.5,8.9,cap,tx,16.35,-2.3);box(g,13.4,1.5,6.6,T[0],tx,17.2,-2.3);box(g,13.9,.24,7.1,cap,tx,18.05,-2.3);box(g,1.1,15.9,8.8,T[1],tx+7.4*s,8.5,-2.3);
    for(const q of[1,-1])txtPlane(g,P.o,9.4,1.3,T[0],'#fff6e2',tx,17.2,-2.3+q*3.36,q>0?0:Math.PI);
    cyl(g,.05,.07,3.2,'#aab2b6',tx-5*s,19.6,-3.4,6);
    // 가운데 로비 + 차양
    box(g,9.6,4.6,7.6,stone,6.6*s,2.9,-1.4);hallGlass(g,8.6,3.7,6.6*s,.9,2.46,2,6,'#e9e2d2');box(g,10.1,.34,8.1,cap,6.6*s,5.35,-1.4);
    // 의회동 : 둥근 지붕
    const wx=15.6*s;box(g,10.6,5.6,9.6,'#f6f0e4',wx,3.4,-1.6);hallGlass(g,9,3.6,wx,1.3,3.24,2,7,stone);{const a=.6,R=5/Math.sin(a),r=new THREE.Mesh(new THREE.CylinderGeometry(R,R,10.4,20,1,false,Math.PI/2-a,2*a).rotateZ(Math.PI/2),M(T[0]));r.position.set(wx,6.42-R*Math.cos(a),-1.6);r.castShadow=true;g.add(r);}
    box(g,11.2,.3,10.4,cap,wx,6.3,-1.6);txtPlane(g,P.n+'의회',4.6,.72,'#f6f0e4',T[0],wx,5.62,3.25);
    // 민원동 : 옥상 정원
    const mx=-16.4*s;box(g,9.2,4.4,9.8,'#ece3d1',mx,2.8,-1.4);hallGlass(g,7.8,2.7,mx,1.2,3.54,1,6,stone);box(g,9.6,.4,10.2,cap,mx,5.2,-1.4);box(g,8.6,.2,9.2,'#8fb573',mx,5.42,-1.4);for(const[a,b,c]of[[-2.9,-3.4,.8],[2.8,-3.6,.7],[-3,2,.7],[1,-1,.62],[3,2.4,.8]])sph(g,c,'#6f9b5c',mx+a,5.9,-1.4+b,1,.85,1);
    txtPlane(g,'민원실',2.8,.62,'#ece3d1','#4b4436',mx,4.4,3.56);
    // 현관 차양 (가운데 계단 앞)
    for(const x of[-4.6,-1.6,1.6,4.6])cyl(g,.2,.24,3.3,'#e8dfcd',x,2.2,5.6,10);box(g,11,.36,3.4,T[0],0,4.0,5.4);box(g,11.3,.12,3.7,cap,0,4.22,5.4);txtPlane(g,P.o,4.6,.8,'#fffaf0',T[0],0,4.72,6.9);box(g,4.9,1.02,.16,'#fffaf0',0,4.74,6.8);
  }else{
    // 본관 4층 : 벽돌 받침 + 크림 벽 + 지붕
    box(g,23,2.5,9.2,'#b67d5f',0,1.75,-2);box(g,22.6,6.1,8.8,'#f5ecd9',0,5.95,-2);box(g,23.3,.26,9.5,cap,0,3.05,-2);
    for(const q of[1,-1]){const z=-2+q*4.42;for(let f=0;f<3;f++)for(const x of[-9.6,-7.5,-5.4,5.4,7.5,9.6]){const m=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.15,.12),winM);m.position.set(x,4.15+f*1.85,z);g.add(m);box(g,1.65,.14,.26,cap,x,3.5+f*1.85,z);}for(const x of[-9.6,-7.5,-5.4,5.4,7.5,9.6]){const m=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.2,.12),winM);m.position.set(x,1.75,-2+q*4.62);g.add(m);}}
    box(g,23.8,.4,10,T[0],0,9.2,-2);roof(g,24.4,10.4,2.5,0,9.35,-2,T[0]);
    // 가운데 문간 : 시계
    box(g,6.8,10.4,10.4,'#fbf4e4',0,5.8,-1.9);box(g,7.2,.36,10.8,T[0],0,11.1,-1.9);roof(g,7.6,11.2,2.6,0,11.25,-1.9,T[0]);hallGlass(g,4.6,3.4,0,5.2,3.33,2,4,'#fbf4e4');
    for(const q of[1,-1]){const c=cyl(g,.98,.98,.16,T[0],0,9.9,-1.9+q*5.22,24);c.rotation.x=Math.PI/2;const d=cyl(g,.82,.82,.18,'#fffdf4',0,9.9,-1.9+q*5.24,24);d.rotation.x=Math.PI/2;box(g,.09,.56,.05,'#40382a',0,10.12,-1.9+q*5.36);box(g,.44,.09,.05,'#40382a',.17*q,9.9,-1.9+q*5.36);}
    // 양옆 날개 : 옥상 정원 하나, 지붕 하나
    for(const q of[1,-1]){const x=15.6*q;box(g,9,4.9,8.4,'#f0e5cf',x,3.05,-1.8);box(g,9.2,1.3,8.6,'#b67d5f',x,1.25,-1.8);hallGlass(g,7.4,2.1,x,2.5,2.44,1,6,'#f0e5cf');box(g,9.6,.36,9,cap,x,5.65,-1.8);
      if(q===s){box(g,8.6,.2,8,'#8fb573',x,5.88,-1.8);for(const[a,b,c]of[[-2.6,-2.6,.8],[2.7,-2.2,.7],[-2.4,1.6,.7],[.6,-.4,.6],[2.6,1.8,.8]])sph(g,c,'#6f9b5c',x+a,6.35,-1.8+b,1,.85,1);txtPlane(g,'민원실',2.6,.58,'#f0e5cf','#4b4436',x,5.05,2.43);}
      else{roof(g,9.8,9.2,1.9,x,5.8,-1.8,T[0]);txtPlane(g,P.n+'의회',3.8,.6,'#f0e5cf',T[0],x,5.05,2.43);}}
    // 현관 기둥
    for(const x of[-4.4,-1.6,1.6,4.4])cyl(g,.26,.32,3.5,'#fffaf0',x,2.35,5.2,12);box(g,10.6,.4,3.4,'#fffaf0',0,4.25,5);box(g,10.9,.16,3.7,T[0],0,4.52,5);box(g,5.6,1.14,.18,'#fffaf0',0,5.12,6.5);txtPlane(g,P.o,5.2,.92,'#fffaf0',T[0],0,5.1,6.61);
  }
  box(g,8,.22,4.5,'#c3b7a0',0,.72,8);box(g,40,.20,13,'#bcbbae',0,.12,14);
  for(const x of[-16,16]){treeAt(g,x,15,1.6,'#698c65');treeAt(g,x,9,1.25,'#78986a');}
  civicFlag(g,-12.4,18.4,'kr');civicFlag(g,-14.7,17.8,'#2f6fb0');civicFlag(g,-17,17,T[0]);}
