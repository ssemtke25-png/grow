// ════════════════════════════════════════════════════════════════
// 62. 농사 (0.9.5) — 밭·비닐하우스·논·과수원·로컬푸드 직매장
//   씨앗 사서 심기 → 마을지킴이가 물 주기 (비 오는 날은 안 줘도 됨) → 자라는 모습 → 거두기 → 직매장에서 팔기
//   물 : 마을지킴이가 주면 하루 2칸 쑥쑥 · 비나 농부가 주면 1칸 · 안 주면 그날은 안 자람 (시들지는 않음)
//   경북 특산물 도감 : 처음 거두면 도감에 올라감 (시군은 경북 직제순)
// ════════════════════════════════════════════════════════════════
CATS.splice(CATS.findIndex(c=>c[0]==='fun'),0,['farm','🌾 농사']);
bar.innerHTML='';for(const[c,lab]of CATS){const bt=document.createElement('button');const[ic,...tx]=lab.split(' ');bt.innerHTML=`<i>${ic}</i><span>${tx.join(' ')}</span>`;bt.title=lab;bt.dataset.c=c;bt.onclick=()=>openStrip(c);bar.appendChild(bt);}

// 작물 : m = 심을 수 있는 달 · d = 자라는 날 · seed = 씨앗 값 · sell = 하나 값 · yld = 거두는 수 · from = 경북 대표 산지
const CROPS={
  spinach:{n:'시금치',ic:'🥬',m:[11,12,1,2],d:3,seed:15,sell:6,yld:10,col:'#3f8f3f',from:'포항시'},
  potato:{n:'감자',ic:'🥔',m:[3,4,5],d:3,seed:20,sell:6,yld:8,col:'#c8a165'},
  lettuce:{n:'상추',ic:'🥗',m:[3,4,9,10],d:2,seed:10,sell:3,yld:10,col:'#8fd06a'},
  yam:{n:'마',ic:'🍠',m:[4,5],d:5,seed:30,sell:12,yld:6,col:'#a5744a',from:'안동시'},
  melon:{n:'참외',ic:'🍈',m:[4,5,6],d:4,seed:30,sell:10,yld:8,col:'#f2c400',from:'성주군'},
  pepper:{n:'고추',ic:'🌶',m:[5,6,7],d:4,seed:30,sell:7,yld:10,col:'#d6202b',from:'영양군'},
  watermelon:{n:'수박',ic:'🍉',m:[5,6,7],d:5,seed:40,sell:30,yld:3,col:'#2f7d32'},
  cabbage:{n:'배추',ic:'🥬',m:[8,9],d:4,seed:20,sell:9,yld:6,col:'#b6dd7a'},
  garlic:{n:'마늘',ic:'🧄',m:[9,10,11],d:5,seed:25,sell:8,yld:8,col:'#f1ede2',from:'의성군'},
  strawberry:{n:'딸기',ic:'🍓',gh:1,d:3,seed:30,sell:4,yld:16,col:'#e53935',from:'고령군'},
  rice:{n:'벼',ic:'🌾',paddy:1,m:[5,6],d:8,seed:40,sell:3,yld:40,col:'#e0b84a'},
  apple:{n:'사과',ic:'🍎',tree:1,fruit:[9,10],seed:100,sell:5,yld:24,col:'#d9302c',from:'영주시·청송군'},
  peach:{n:'복숭아',ic:'🍑',tree:1,fruit:[7,8],seed:100,sell:6,yld:20,col:'#f7a1a1',from:'경산시·청도군'},
  grape:{n:'포도',ic:'🍇',tree:1,fruit:[8,9],seed:100,sell:6,yld:20,col:'#6a3d9a',from:'영천시·상주시'},
  persimmon:{n:'감',ic:'🟠',tree:1,fruit:[10,11],seed:100,sell:4,yld:28,col:'#f08a24',from:'상주시·청도군'}};
const TREE_GROW=7;   // 묘목이 다 자라는 날

Object.assign(B,{
  farmland:{cat:'farm',noPlate:1,n:'밭',ic:'🟫',w:2,d:2,job:2,lv:0,info:'씨앗을 심고 물을 주면 자라요 · 계절마다 심는 작물이 달라요'},
  greenhouse:{cat:'farm',noPlate:1,n:'비닐하우스',ic:'⛺',w:3,d:2,job:2,lv:0,info:'겨울에도 키울 수 있어요 · 딸기는 여기서만'},
  paddy:{cat:'farm',noPlate:1,n:'논',ic:'🌾',w:3,d:3,job:3,lv:0,info:'벼를 키워요 (5~6월 심기) · 물이 차 있어 물 주기는 안 해도 돼요'},
  orchard:{cat:'farm',noPlate:1,n:'과수원',ic:'🌳',w:3,d:3,job:3,lv:0,info:'묘목을 심으면 해마다 열매가 열려요 · 물 주기는 안 해도 돼요'},
  farmshop:{cat:'farm',n:'로컬푸드 직매장',ic:'🧺',w:2,d:2,job:6,lv:0,info:'거둔 농산물을 여기서 팔아요'}});
Object.assign(ROLES,{farmland:[['농장주'],['농부',1]],greenhouse:[['농장주'],['농부',1]],paddy:[['농장주'],['농부',1]],orchard:[['농장주'],['농부',1],['과수원 관리인',1]],farmshop:[['점장'],['매장 직원',3],['계산 직원',2]]});
const FARMK={farmland:1,greenhouse:1,paddy:1,orchard:1};

Object.assign(MAKE,{
  farmland(){const g=new THREE.Group();box(g,3.9,.12,3.9,'#92704e',0,.06,0);for(const z of [-1.72,1.72])box(g,3.65,.12,.22,'#9eb879',0,.13,z);for(const z of[-1.2,-.4,.4,1.2])box(g,3.4,.1,.42,'#9b7653',0,.16,z);
    for(const[x,z]of[[-1.9,-1.9],[1.9,-1.9],[-1.9,1.9],[1.9,1.9],[0,-1.9],[-1.9,0],[1.9,0]])box(g,.1,.5,.1,'#8b5a2b',x,.3,z);
    for(const[x,z,sx,sz]of[[0,-1.9,3.8,.05],[-1.9,0,.05,3.8],[1.9,0,.05,3.8]])box(g,sx,.06,sz,'#8b5a2b',x,.45,z);return g;},
  greenhouse(){const g=new THREE.Group();box(g,5.9,.12,3.9,'#8a6646',0,.06,0);for(const z of[-1.1,0,1.1])box(g,5.2,.1,.5,'#9b7653',0,.16,z);
    for(let q=0;q<5;q++){const x=-2.8+q*1.4;for(let a=0;a<=8;a++){const t=a/8*Math.PI,y=Math.sin(t)*1.8,z=Math.cos(t)*1.85;box(g,.06,.06,.06,'#d0d6dc',x,y+.1,z);}
      const r=new THREE.Mesh(new THREE.TorusGeometry(1.85,.04,4,16,Math.PI),M('#d0d6dc'));r.rotation.y=Math.PI/2;r.position.set(x,.1,0);g.add(r);}
    box(g,5.8,.06,.06,'#d0d6dc',0,1.9,0);return g;},
  paddy(){const g=new THREE.Group();box(g,5.9,.1,5.9,'#7a6a4a',0,.05,0);box(g,5.4,.04,5.4,'#83b6bc',0,.13,0);for(let q=0;q<5;q++)box(g,4.8,.012,.035,'#b8d6cc',0,.155,-2+q*.9);
    for(const[x,z,sx,sz]of[[0,-2.8,5.9,.3],[0,2.8,5.9,.3],[-2.8,0,.3,5.9],[2.8,0,.3,5.9]])box(g,sx,.22,sz,'#8c9a5a',x,.11,z);return g;},
  orchard(){const g=new THREE.Group();box(g,5.9,.1,5.9,'#86b86e',0,.05,0);for(let q=0;q<3;q++)box(g,5.2,.02,.5,'#a4875e',0,.11,-1.8+q*1.8);
    for(const[x,z]of[[-2.9,-2.9],[2.9,-2.9],[-2.9,2.9],[2.9,2.9]])box(g,.12,.8,.12,'#8b5a2b',x,.4,z);
    for(const[x,z,sx,sz]of[[0,-2.9,5.8,.05],[-2.9,0,.05,5.8],[2.9,0,.05,5.8]])box(g,sx,.06,sz,'#8b5a2b',x,.7,z);return g;},
  farmshop(){const g=new THREE.Group();box(g,3.6,2.2,2.6,'#f4efe2',0,1.1,-.4);box(g,3.9,.3,3,'#6b8e3a',0,2.35,-.4);
    for(let q=0;q<6;q++)box(g,.6,.08,.9,q%2?'#ffffff':'#6b8e3a',-1.5+q*.6,1.9,1.15).rotation.x=.35;
    for(const x of[-1.2,1.2])box(g,.08,.5,.08,'#4f6b2a',x,2.62,.86);signBoard(g,'로컬푸드 직매장',2.8,.5,'#6b8e3a','#ffffff',0,2.82,.96);box(g,1.2,1.6,.06,'#9ec7e8',0,.8,.92);
    for(const[x,c]of[[-1.3,'#d9302c'],[-.75,'#f2c400'],[.75,'#e53935'],[1.3,'#2f7d32']]){box(g,.45,.3,.45,'#b07a44',x,.15,1.4);sph(g,.16,c,x,.38,1.4,1,.7,1);}return g;}});

// ── 상태 ──
const FARM={gold:300,inv:{},dex:{},day:-1};
const FREE=true;   // 시험 중 : 돈 무제한 (씨앗·동물 값을 빼지 않음)
const goldText=()=>FREE?'∞ 무제한 (시험 중)':`${FARM.gold.toLocaleString()}원`;
const ITEM=c=>CROPS[c]||PRODS[c];
const PRODS={egg:{n:'달걀',ic:'🥚',sell:3},milk:{n:'우유',ic:'🥛',sell:8},honey:{n:'꿀',ic:'🍯',sell:12}};
const farmG=new THREE.Group();scene.add(farmG);
const fmOf=o=>o.fm||(o.fm={c:null,age:0,w:0,ripe:false,hy:-1});
const fDay=()=>Math.floor(gameMin/1440),fMon=d=>GD(d).m,fYear=d=>GD(d).y-2027;
const isFarm=o=>o&&FARMK[o.k];
function canPlant(o,c){const C=CROPS[c],m=fMon(fDay());
  if(o.k==='paddy')return C.paddy?(C.m.includes(m)?'':`${C.m.join('·')}월에 심어요`):'논에는 벼만 심어요';
  if(o.k==='orchard')return C.tree?'':'과수원에는 나무만 심어요';
  if(C.tree||C.paddy)return o.k==='greenhouse'?'비닐하우스에는 채소·과일 씨앗만':'밭에는 못 심어요';
  if(o.k==='greenhouse')return '';
  if(C.gh)return '비닐하우스에서만 키워요';
  return C.m.includes(m)?'':`${C.m.join('·')}월에 심어요`;}
const stageOf=o=>{const f=o.fm;if(!f||!f.c)return-1;const C=CROPS[f.c];if(C.tree)return f.age<TREE_GROW?(f.age<3?1:2):(f.ripe?4:3);if(f.ripe)return 4;const r=f.age/C.d;return r<=0?0:r<.34?1:r<.67?2:3;};
const needsWater=o=>{const f=o.fm;return f&&f.c&&!f.ripe&&(o.k==='farmland'||o.k==='greenhouse');};

// ── 하루가 지날 때 ──
function farmNewDay(D){for(const o of built){if(!isFarm(o)||!o.fm||!o.fm.c)continue;const f=o.fm,C=CROPS[f.c],m=fMon(D);
    if(C.tree){if(f.age<TREE_GROW)f.age++;else if(C.fruit.includes(m)&&f.hy!==fYear(D)&&!f.ripe)f.ripe=true;}
    else if(!f.ripe){let g=o.k==='paddy'?1:f.w;const winter=(m===12||m<=2)&&o.k==='farmland'&&!C.m.includes(m);if(winter)g=0;f.age=Math.min(C.d,f.age+g);if(f.age>=C.d)f.ripe=true;}
    f.w=0;if(needsWater(o)&&o.k==='farmland'&&WX(D).rain)f.w=1;   // 비 오는 날 : 밭은 저절로 촉촉
    farmDraw(o);}}
// 본보기 마을 : 바깥쪽 길가에 농사 마을 한 곳 (자라는 단계가 다 보이게)
function demoFarm(){FARM.demoDone=1;if(window.DEMO_DATA?.planningPreview?.layout==='새빛 신도시'){
 // Populate the planned farms in place; do not insert new properties.
 let n=0;for(const o of built){const choices={farmland:['melon','pepper','potato'],paddy:['rice'],orchard:['apple','grape'],greenhouse:['strawberry']}[o.k];
 if(choices){const c=choices[n++%choices.length],C=CROPS[c],f=fmOf(o);if(C){f.c=c;f.age=C.tree?TREE_GROW:Math.max(0,C.d-1);f.ripe=!!C.tree||n%2===0;if(f.ripe&&!C.tree)f.age=C.d;f.w=2;farmDraw(o);}}
 if(RANCHK[o.k]){o.an={n:Math.min(4,ANIM[o.k].max),fed:2,ready:2};ranchDraw(o);}}
 return;}const want=[['farmland','melon',2],['coop',null,{n:5,ready:4}],['dairy',null,{n:3,fed:2}],['greenhouse','strawberry',9],['apiary',null,{n:4,ready:3}],['farmland','pepper',1],['paddy','rice',4],['orchard','apple',9],['farmland','potato',3],['farmshop'],['orchard','grape',5]];
  const ids=Object.values(RR).filter(R=>R.path&&R.path.length>20&&R.type!=='alley').sort((a,b)=>{const c=R=>{const p=R.path[Math.floor(R.path.length/2)];return -Math.hypot(p[0],p[1]);};return c(a)-c(b);});
  for(const R of ids){const placed=[];for(const[k,c,st]of want){let o=null;for(let n=2;n<R.path.length-2&&!o;n++){const[pi,pj]=R.path[n];for(const[di,dj,rot]of[[0,-B[k].d,0],[0,R.w,2],[-B[k].w,0,1],[R.w,0,3]]){if(o)break;const i=pi+di,j=pj+dj;if(Math.hypot(i,j)<40)continue;if(!check(k,i,j,rot).bad)o=addBuilt(k,i,j,rot,false);}}
      if(o){placed.push(o);if(c){const C=CROPS[c],f=fmOf(o);f.c=c;if(C.tree){f.age=TREE_GROW;f.ripe=st>=9;}else{f.age=st>=9?C.d:Math.min(C.d-1,st);f.ripe=st>=9;}f.w=st===1?2:0;farmDraw(o);}if(RANCHK[k]&&st){o.an={n:st.n,fed:st.fed||0,ready:st.ready||0};ranchDraw(o);}}}
    if(placed.length>=10)break;for(const o of placed)removeBuilt(o),scene.remove(o.g);}}
function farmTick(dt,now){if(DEMO_DC&&!FARM.demoDone&&built.length)demoFarm();const D=fDay();if(FARM.day<0)FARM.day=D;if(D!==FARM.day){const n=Math.min(30,D-FARM.day);for(let q=n-1;q>=0;q--)farmNewDay(D-q);FARM.day=D;}
  // 오후 5시 : 아직 목마른 밭은 일하는 농부가 물을 줌 (1칸)
  const h=(gameMin/60)%24;if(h>=17&&FARM.wDay!==D){FARM.wDay=D;for(const o of built)if(needsWater(o)&&!o.fm.w&&o.staff&&o.staff.length){o.fm.w=1;farmDraw(o);}}
  // 3.1.2 : 작물 표시는 가까운 밭에서만 (멀어지면 작아지며 사라짐) · 건물 뒤에 있으면 가려짐 · 기차·배를 타고 있을 때는 안 보임
  const lim=typeof grow270!=='undefined'&&grow270.active()?0:PLAY.on?20:95;for(const[uid,G]of FG){const s=G.userData.bub;if(!s)continue;const d=lim?s.getWorldPosition(BV).distanceTo(camera.position):1e9,k=Math.min(1,(lim-d)/(lim*.2));s.visible=k>.03;if(!s.visible)continue;s.scale.set(1.1*k,1.1*k,1);s.position.y=G.userData.by+Math.sin(now/300)*.12;}}

// ── 그리기 ──
const FG=new Map(),FGEO={sprout:new THREE.ConeGeometry(.09,.25,5),leaf:new THREE.SphereGeometry(.2,7,5),fruit:new THREE.SphereGeometry(.11,7,5),blade:new THREE.ConeGeometry(.05,.55,4),trunk:new THREE.CylinderGeometry(.1,.14,1,6),crown:new THREE.SphereGeometry(.8,9,7),flower:new THREE.SphereGeometry(.05,5,4)};
const wetM=M('#5a3e28'),coverM=new THREE.MeshStandardMaterial({color:'#f4f8fb',transparent:true,opacity:.32,roughness:.3,side:THREE.DoubleSide,depthWrite:false});
const BUBC={};function bubble(t){if(BUBC[t])return BUBC[t];const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle='#ffffff';g.beginPath();g.arc(64,58,52,0,7);g.fill();g.beginPath();g.moveTo(48,100);g.lineTo(64,124);g.lineTo(80,100);g.fill();
  g.font='64px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,62);return BUBC[t]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),alphaTest:.3});}
const BV=new THREE.Vector3();
function plotSpots(o){if(o.k==='farmland'){const L=[];for(const z of[-1.2,-.4,.4,1.2])for(const x of[-1.2,-.4,.4,1.2])L.push([x,z]);return L;}
  if(o.k==='greenhouse'){const L=[];for(const z of[-1.1,0,1.1])for(let q=0;q<6;q++)L.push([-2.3+q*.92,z]);return L;}
  if(o.k==='paddy'){const L=[];for(let a=0;a<8;a++)for(let b=0;b<8;b++)L.push([-2.3+a*.66,-2.3+b*.66]);return L;}
  return[[-1.8,-1.8],[0,-1.8],[1.8,-1.8],[-1.8,1.4],[0,1.4],[1.8,1.4]];}
function farmDraw(o){let G=FG.get(o.uid);if(G){farmG.remove(G);G.traverse(m=>{if(m.isMesh&&m.material===VCM)m.geometry.dispose();});FG.delete(o.uid);}if(!built.includes(o)||!isFarm(o))return;
  G=new THREE.Group();G.position.set(o.g.position.x,o.g.position.y+(o.m?o.m.position.y:0),o.g.position.z);G.rotation.y=-o.rot*Math.PI/2;FG.set(o.uid,G);farmG.add(G);
  const f=fmOf(o),C=f.c&&CROPS[f.c],s=stageOf(o),add=(geo,mat,x,y,z,sc=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.setScalar(sc);G.add(m);return m;};
  if(o.k==='greenhouse'){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.85,1.85,5.8,14,1,true,0,Math.PI),coverM);c.rotation.z=Math.PI/2;c.rotation.x=-Math.PI/2;c.position.y=.1;c.renderOrder=2;G.add(c);}
  if(f.w&&needsWater(o)){const w=o.k==='farmland'?3.6:5.4,d=o.k==='farmland'?3.6:3.5;const mini=o.m&&o.m.userData.mini,Z=!mini?[0]:o.k==='farmland'?[-1.2,-.4,.4,1.2]:[-1.08,0,1.08];for(const z of Z){const p=new THREE.Mesh(mini?new THREE.PlaneGeometry(o.k==='farmland'?3.05:5.08,.48):new THREE.PlaneGeometry(w,d),wetM);p.rotation.x=-Math.PI/2;p.position.set(0,.219,z);G.add(p);}}   // 3.3.1 : 새 밭은 이랑만 촉촉하게
  if(C){const leafM=M(o.k==='paddy'&&s===4?'#d9b44a':o.k==='paddy'?'#6fbf4a':'#4e9a3a'),frM=M(C.col);
    for(const[x,z]of plotSpots(o)){
      if(C.tree){const big=f.age>=TREE_GROW,sc=big?1:.35+f.age/TREE_GROW*.5;add(FGEO.trunk,M('#7a5230'),x,.6*sc+.1,z,sc);add(FGEO.crown,M(f.c==='grape'?'#5f9a3c':'#4f9a45'),x,1.45*sc+.1,z,sc);add(FGEO.crown,M('#79ad54'),x-.27*sc,1.72*sc+.1,z+.12*sc,sc*.66);
        if(s===4)for(let q=0;q<7;q++){const a=q*0.9,r=.62;add(FGEO.fruit,frM,x+Math.cos(a)*r,1.3+((q%3)-1)*.25,z+Math.sin(a)*r,1.3);}
        else if(big&&C.fruit.includes(fMon(fDay())))for(let q=0;q<5;q++)add(FGEO.flower,M('#ffffff'),x+Math.cos(q)*.7,1.6,z+Math.sin(q)*.7);continue;}
      if(o.k==='paddy'){if(s<1)continue;const h=s===1?.4:s===2?.7:1;for(const[a,b]of[[0,0],[.12,.05],[-.1,.08]]){const m=add(FGEO.blade,leafM,x+a,.10+.27*h,z+b);m.scale.set(1,h,1);}continue;}
      const y=.22;if(s===0){add(FGEO.flower,M('#5a3e28'),x,y,z);continue;}
      if(s===1){add(FGEO.sprout,leafM,x,y+.12,z);continue;}
      add(FGEO.leaf,leafM,x,y+.15,z,s===2?.7:1);
      if(s===3)add(FGEO.flower,M(f.c==='potato'?'#e8d9f5':'#ffffff'),x,y+.38,z);
      if(s===4){const big=f.c==='watermelon'||f.c==='melon'||f.c==='cabbage';if(f.c==='cabbage'||f.c==='spinach'||f.c==='lettuce')add(FGEO.leaf,frM,x,y+.2,z,1.15);else if(big)add(FGEO.fruit,frM,x+.15,y+.12,z+.15,2.2);else for(const[a2,b2]of[[.2,.1],[-.15,.18],[.05,-.21]])add(FGEO.fruit,frM,x+a2,y+.12,z+b2,1.1);}}}
  mergeModel(G);farmSign(G,o,C?`${C.n}${C.tree&&f.age<TREE_GROW?' 묘목':''}`:({farmland:'빈 밭',greenhouse:'빈 하우스',paddy:'빈 논',orchard:'빈 과수원'})[o.k]);
  let bt=null;if(s===4)bt=C.ic;else if(needsWater(o)&&!f.w)bt='💧';else if(!f.c&&(o.k!=='farmland'||canPlant(o,'potato')===''||canPlant(o,'lettuce')===''||canPlant(o,'spinach')===''))bt='🌱';
  if(bt){const sp=new THREE.Sprite(bubble(bt));sp.scale.set(1.1,1.1,1);const by=o.k==='greenhouse'?2.8:o.k==='orchard'?3:1.8;sp.position.set(0,by,0);sp.renderOrder=5;G.add(sp);G.userData.bub=sp;G.userData.by=by;}}
// 팻말 : 앞쪽 모서리에 나무 팻말 + 이름 (건물번호판 대신)
const SIGNP={farmland:[1.3,1.95],greenhouse:[2.3,2.05],paddy:[2.4,3.1],orchard:[2.3,3.05],coop:[1.4,2.05],dairy:[2.3,3.05],apiary:[1.4,2.05]};
function farmSign(G,o,t){const p=SIGNP[o.k];if(!p||!t)return;const[x,z]=p,s=new THREE.Group();s.position.set(x,0,z);G.add(s);
  if(o.k!=='farmland')box(s,.08,.6,.08,'#7a5230',0,.3,0);box(s,1.1,.42,.06,'#c8a165',0,.62,0);const fs=t.length>5?.11:.16;txtPlane(s,t,1.02,.36,'#c8a165','#4a2e12',0,.62,.035);}
function farmDrawAll(){for(const[uid,G]of FG){farmG.remove(G);}FG.clear();for(const o of built)if(isFarm(o))farmDraw(o);}

// 건물이 생기고 없어질 때 따라 그리기
{const _ab=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab(k,i0,j0,rot,anim);if(o&&FARMK[k])farmDraw(o);return o;};
 const _rb=removeBuilt;removeBuilt=function(o){_rb(o);const G=FG.get(o&&o.uid);if(G){farmG.remove(G);G.traverse(m=>{if(m.isMesh&&m.material===VCM)m.geometry.dispose();});FG.delete(o.uid);}};}

// ── 마을지킴이 가까이? ──
const fCenter=o=>o.g.position,heroNear=(o,r)=>hero&&Math.hypot(hero.position.x-fCenter(o).x,hero.position.z-fCenter(o).z)<(r||((Math.max(B[o.k].w,B[o.k].d)*CS)/2+3.5));
function heroTo(o){if(!hero)return;const p=fCenter(o),r=(B[o.k].d*CS)/2+1.2,a=-o.rot*Math.PI/2,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;hero.position.set(x,groundAt(x,z),z);
  follow=true;if(typeof bFollow!=='undefined')bFollow.classList.add('on');toast('마을지킴이가 달려왔어요 🏃');}

// ── 하는 일 ──
function farmWater(o){const f=fmOf(o);if(!needsWater(o))return;if(f.w>=2)return toast('오늘은 벌써 물을 줬어요');if(!heroNear(o))return toast('마을지킴이가 가까이 가야 물을 줄 수 있어요');
  f.w=2;sfx&&sfx('click');toast(`💧 물을 줬어요! 오늘은 쑥쑥 자라요`);farmDraw(o);}
function farmPlant(o,c){const f=fmOf(o),C=CROPS[c];if(f.c)return;const why=canPlant(o,c);if(why)return toast(why);if(!FREE&&FARM.gold<C.seed)return toast(`돈이 모자라요 · ${C.seed}원 필요해요 (지금 ${FARM.gold}원)`);
  if(!heroNear(o))return toast('마을지킴이가 가까이 가야 심을 수 있어요');if(!FREE)FARM.gold-=C.seed;Object.assign(f,{c,age:0,w:0,ripe:false,hy:-1});
  if(o.k==='paddy')f.w=1;toast(`${C.ic} ${C.n} ${C.tree?'묘목':'씨앗'}을 심었어요${needsWater(o)?' · 물을 주세요 💧':''}`);sfx&&sfx('dig','hoe');farmDraw(o);}
function farmHarvest(o){const f=fmOf(o),C=f.c&&CROPS[f.c];if(!C||!f.ripe)return;if(!heroNear(o))return toast('마을지킴이가 가까이 가야 거둘 수 있어요');
  const staffed=o.staff&&o.staff.length>=B[o.k].job,n=C.yld+(staffed?Math.ceil(C.yld*.25):0);FARM.inv[f.c]=(FARM.inv[f.c]||0)+n;
  const first=!FARM.dex[f.c];FARM.dex[f.c]=1;
  if(C.tree){f.ripe=false;f.hy=fYear(fDay());}else{f.c=null;f.age=0;f.ripe=false;f.w=0;}
  toast(`🧺 ${C.ic} ${C.n} ${n}개를 거뒀어요!${staffed?' (농부가 도와서 더 많이)':''}`);sfx&&sfx('harvest');
  if(first&&C.from)news(`경북 특산물 도감에 새로 올라갔어요 · ${C.n} (${C.from})`,C.ic);else if(first)news(`처음으로 거뒀어요 · ${C.n}`,C.ic);farmDraw(o);}
function farmSell(){let t=0,n=0;for(const[c,k]of Object.entries(FARM.inv)){if(!k)continue;t+=k*ITEM(c).sell;n+=k;FARM.inv[c]=0;}if(!n)return toast('팔 농산물이 없어요 · 밭에서 거둬 오세요');
  FARM.gold+=t;FARM.earned=(FARM.earned||0)+t;toast(`💰 ${n}개를 팔아 ${t.toLocaleString()}원을 벌었어요`);sfx&&sfx('coin');news(`로컬푸드 직매장에 우리 마을 농산물 ${n}개가 나왔어요`,'🧺');}

// ── 정보 창 ──
const invText=()=>{const L=Object.entries(FARM.inv).filter(([c,k])=>k>0).map(([c,k])=>`${ITEM(c).ic} ${ITEM(c).n} ${k}`);return L.length?L.join(' · '):'비어 있어요';};
// 도감 : 시군은 경북 직제순 (포항 경주 김천 안동 구미 영주 영천 상주 문경 경산 의성 청송 영양 영덕 청도 고령 성주 칠곡 예천 봉화 울진 울릉)
function dexHTML(){const L=Object.entries(CROPS).filter(([c,C])=>C.from);const got=L.filter(([c])=>FARM.dex[c]).length;
  return `<div class="sub">📖 경북 특산물 도감 (${got} / ${L.length})</div>`+L.map(([c,C])=>`<div class="row"><span>${FARM.dex[c]?C.ic+' '+C.n:'❔ ？？？'}</span><b>${FARM.dex[c]?C.from:'아직 못 거뒀어요'}</b></div>`).join('');}
function farmPanelHTML(o){const f=fmOf(o),C=f.c&&CROPS[f.c],s=stageOf(o),m=fMon(fDay());let h=`<div class="fm">`;
  h+=row('💰 가진 돈',goldText());
  if(!C){h+=`<div class="sub">${o.k==='orchard'?'묘목 고르기':'씨앗 고르기'} (지금 ${m}월)</div><div class="seeds">`;
    for(const[c,K]of Object.entries(CROPS)){const why=canPlant(o,c);if(why&&(o.k==='paddy'?!K.paddy:o.k==='orchard'?!K.tree:(K.tree||K.paddy)))continue;
      h+=`<button data-c="${c}" ${why?'disabled':''} title="${why}">${K.ic} ${K.n}<small>${K.seed}원 · ${K.tree?`${TREE_GROW}일 뒤 해마다 ${K.fruit.join('·')}월`:`${K.d}일`}${why?` · ${why}`:''}</small></button>`;}
    h+=`</div>`;if(o.k==='farmland'&&(m===12||m<=2))h+=`<div class="why">겨울엔 시금치만 밭에서 자라요 · 다른 작물은 비닐하우스에서 키워 보세요</div>`;}
  else{const stN=['씨앗','싹','잎','꽃','다 자람'][s]||'';
    h+=row('심은 것',`${C.ic} ${C.n}${C.from?` <small>(${C.from})</small>`:''}`);
    if(C.tree)h+=row('나무',f.age<TREE_GROW?`묘목 · ${f.age} / ${TREE_GROW}일`:f.ripe?'열매가 익었어요!':`다 큰 나무 · 열매는 ${C.fruit.join('·')}월`);
    else h+=row('자람',`${stN} · ${f.age} / ${C.d}일`)+`<div class="wbar"><i style="width:${Math.round(f.age/C.d*100)}%"></i></div>`;
    if(needsWater(o))h+=row('물',f.w>=2?'💧 마을지킴이가 줬어요 (쑥쑥)':f.w?(WX(fDay()).rain?'🌧 비가 와서 촉촉해요':'💧 농부가 줬어요'):'🥵 목말라요');}
  h+=row('🧺 창고',invText());
  if(!heroNear(o))h+=`<div class="why">마을지킴이가 가까이 있어야 심고 · 물 주고 · 거둘 수 있어요${TOUCH.t(' (가까이에서 E 키)','')}</div>`;
  h+=`<div class="why" style="font-size:12px">물은 하루에 한 번 · 마을지킴이가 주면 하루에 2일치 자라요 · 비 오는 날과 농부가 준 날은 1일치 · 오후 5시까지 물이 없으면 일하는 농부가 줘요</div></div>`;return h;}
function farmActs(o){const f=fmOf(o),near=heroNear(o);let a='';if(!near)a+='<button id="fGo">🏃 가까이 가기</button>';
  if(f.ripe)a+='<button id="fHv">🧺 거두기</button>';else if(needsWater(o)&&f.w<2)a+='<button id="fW">💧 물 주기</button>';
  if(f.c&&!f.ripe)a+='<button id="fRm">🗑 뽑기</button>';return a;}
function farmBind(o){const re=()=>showInfo(o);const on=(id,fn)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{fn();re();};};
  on('fGo',()=>heroTo(o));on('fHv',()=>farmHarvest(o));on('fW',()=>farmWater(o));on('fRm',()=>{const f=fmOf(o);f.c=null;f.age=0;f.ripe=false;toast('뽑았어요');farmDraw(o);});
  iB.querySelectorAll('.seeds button').forEach(b=>b.onclick=()=>{farmPlant(o,b.dataset.c);re();});}
{const _si=showInfo;showInfo=function(s){_si(s);if(!s||!B[s.k]||s.res||s.car)return;
  if(isFarm(s)){iB.insertAdjacentHTML('afterbegin',farmPanelHTML(s));iA.insertAdjacentHTML('afterbegin',farmActs(s));farmBind(s);}
  else if(s.k==='farmshop'){iB.insertAdjacentHTML('afterbegin',`<div class="fm">${row('💰 가진 돈',goldText())}${row('🧺 창고',invText())}${Object.entries(FARM.inv).filter(([c,k])=>k>0).map(([c,k])=>row(`${ITEM(c).ic} ${ITEM(c).n} ${k}개 × ${ITEM(c).sell}원`,`${(k*ITEM(c).sell).toLocaleString()}원`)).join('')}${dexHTML()}</div>`);
    iA.insertAdjacentHTML('afterbegin','<button id="fSell">💰 다 팔기</button>');document.getElementById('fSell').onclick=()=>{if(!o_road(s))return toast('길에 붙여야 문을 열어요');farmSell();showInfo(s);};}};}
const o_road=o=>!!o.road;

// E 키 : 가장 가까운 밭에서 할 일 (거두기 → 물 주기 → 정보)
addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.target.tagName==='INPUT'||!hero)return;let best=null,bd=1e9;for(const o of built){if(!isFarm(o))continue;const d=Math.hypot(hero.position.x-fCenter(o).x,hero.position.z-fCenter(o).z);if(d<bd&&heroNear(o)){bd=d;best=o;}}
  if(!best){if(!built.some(o=>RANCHK[o.k]&&heroNear(o)))toast('가까이에 밭이나 축사가 없어요');return;}const f=fmOf(best);if(f.ripe)farmHarvest(best);else if(needsWater(best)&&f.w<2)farmWater(best);else showInfo(best);if(sel===best)showInfo(best);});

// 매 장면
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);farmTick(dt,now);};}
// 저장 · 불러오기 (80_main 이 부름)
function farmSave(){const p={},a={};for(const o of built){if(isFarm(o)&&o.fm&&o.fm.c)p[`${o.k},${o.i0},${o.j0}`]=o.fm;if(RANCHK[o.k]&&o.an&&o.an.n)a[`${o.k},${o.i0},${o.j0}`]=o.an;}return{g:FARM.gold,i:FARM.inv,x:FARM.dex,p,a};}
function farmLoad(s){if(!s)return;FARM.gold=s.g??300;FARM.inv=s.i||{};FARM.dex=s.x||{};for(const o of built){const f=s.p&&s.p[`${o.k},${o.i0},${o.j0}`];if(f&&isFarm(o)){o.fm=f;farmDraw(o);}const an=s.a&&s.a[`${o.k},${o.i0},${o.j0}`];if(an&&RANCHK[o.k]){o.an=an;ranchDraw(o);}}}
// 스타일

// 옮기기 : 심어 둔 작물도 같이 옮김 · 동전 소리
{const _mv=moveBuilt;moveBuilt=function(o){FARM.moving=o.fm&&o.fm.c?{k:o.k,fm:o.fm}:null;_mv(o);};
 const _ab2=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab2(k,i0,j0,rot,anim);if(o&&FARM.moving&&FARM.moving.k===k&&!LOADING){o.fm=FARM.moving.fm;FARM.moving=null;farmDraw(o);}return o;};
 const _s=sfx;sfx=function(k){if(k==='coin'){try{if(SND&&audio()){const t=AC.currentTime;tone(988,t,.08,'triangle',.07);tone(1319,t+.08,.16,'triangle',.07);}}catch(e){}return;}_s(k);};}

// ════════════════════════════════════════════════════════════════
// 축사 (0.9.6) — 닭장·젖소 목장·양봉장
//   동물 들이기 → 먹이 주기 (마을지킴이가 주면 넉넉히 · 오후 5시까지 안 주면 농부가 조금) → 다음 날 달걀·우유가 쌓임 → 모으기 → 직매장
//   꿀벌은 먹이 대신 꽃 피는 철(4~10월)에 꿀을 모아요
// ════════════════════════════════════════════════════════════════
const ANIM={coop:{a:'닭',ic:'🐔',p:'egg',max:6,price:20,per:1},dairy:{a:'젖소',ic:'🐄',p:'milk',max:4,price:80,per:1},apiary:{a:'꿀벌통',ic:'🐝',p:'honey',max:4,price:40,per:1,months:[4,5,6,7,8,9,10]}};
const RANCHK={coop:1,dairy:1,apiary:1};
Object.assign(B,{
  coop:{cat:'farm',noPlate:1,n:'닭장',ic:'🐔',w:2,d:2,job:2,lv:0,info:'닭을 키워요 · 먹이를 주면 다음 날 달걀'},
  dairy:{cat:'farm',noPlate:1,n:'젖소 목장',ic:'🐄',w:3,d:3,job:3,lv:0,info:'젖소를 키워요 · 먹이를 주면 다음 날 우유'},
  apiary:{cat:'farm',noPlate:1,n:'양봉장',ic:'🐝',w:2,d:2,job:2,lv:0,info:'꿀벌통을 놓아요 · 꽃 피는 철(4~10월)에 꿀이 모여요'}});
Object.assign(ROLES,{coop:[['농장주'],['농부',1]],dairy:[['목장주'],['목장 직원',1]],apiary:[['양봉가'],['농부',1]]});
Object.assign(MAKE,{
  coop(){const g=new THREE.Group();box(g,3.9,.1,3.9,'#c9b27a',0,.05,0);box(g,1.6,1.05,1.3,'#f4efe2',-.9,.52,-1.1);const r=box(g,1.9,.1,.98,'#c94b3a',-.9,1.27,-1.5);r.rotation.x=-.5;const r2=box(g,1.9,.1,.98,'#c94b3a',-.9,1.27,-.7);r2.rotation.x=.5;box(g,1.94,.1,.16,'#a83b2c',-.9,1.52,-1.1);for(const x of[-1.67,-.13])gable(g,1.3,.4,.06,'#f4efe2',x,1.03,-1.1,Math.PI/2);
    box(g,.4,.5,.06,'#6b4a2b',-.9,.25,-.44);for(let q=0;q<4;q++)box(g,.06,.06,.9,'#8b5a2b',-.4+q*.15,.4-q*.08,-.2);box(g,.7,.12,.4,'#b0b6bc',1.1,.1,-1.3);
    for(const[x,z]of[[-1.9,-1.9],[1.9,-1.9],[-1.9,1.9],[1.9,1.9],[0,1.9],[1.9,0],[-1.9,0]])box(g,.08,.7,.08,'#e8e8e8',x,.35,z);for(const[x,z,sx,sz]of[[0,1.9,3.8,.03],[1.9,0,.03,3.8],[-1.9,0,.03,3.8],[0,-1.9,3.8,.03]])box(g,sx,.5,sz,'#dcdcdc',x,.4,z);return g;},
  dairy(){const g=new THREE.Group();box(g,5.9,.1,5.9,'#8fbf6a',0,.05,0);box(g,2.8,1.8,1.8,'#a8402f',-1.2,.9,-1.9);box(g,3.0,.15,2.0,'#f4efe2',-1.2,1.85,-1.9);box(g,.9,1.2,.06,'#f4efe2',-1.2,.6,-.98);
    cyl(g,.45,.45,2.4,'#d8dde2',1.6,1.2,-2.2,10);sph(g,.45,'#d8dde2',1.6,2.4,-2.2);box(g,1.6,.3,.5,'#8b5a2b',1.4,.2,.8);box(g,1.4,.1,.36,'#d9c26a',1.4,.38,.8);
    for(const[x,z]of[[-2.9,-2.9],[2.9,-2.9],[-2.9,2.9],[2.9,2.9],[0,2.9],[2.9,0],[-2.9,0],[0,-2.9]])box(g,.12,.9,.12,'#8b5a2b',x,.45,z);for(const y of[.4,.75])for(const[x,z,sx,sz]of[[0,2.9,5.8,.05],[2.9,0,.05,5.8],[-2.9,0,.05,5.8]])box(g,sx,.06,sz,'#8b5a2b',x,y,z);return g;},
  apiary(){const g=new THREE.Group();box(g,3.9,.1,3.9,'#86b86e',0,.05,0);for(const[x,z,c]of[[-1.3,-1.2,'#f4d06f'],[1.3,-1.2,'#ef8fb1'],[-1.3,.9,'#b39ddb'],[1.3,.9,'#ffffff']])for(let q=0;q<5;q++){const a=x+Math.cos(q*1.3)*.35,b=z+Math.sin(q*1.3)*.35;sph(g,.1,c,a,.36,b);cyl(g,.02,.02,.26,'#5f8f45',a,.2,b,4);sph(g,.09,'#7fae62',a,.13,b,1.2,.5,1.2);}
    for(const[x,z]of[[-1.9,-1.9],[1.9,-1.9],[-1.9,1.9],[1.9,1.9]])box(g,.08,.6,.08,'#8b5a2b',x,.3,z);for(const[x,z,sx,sz]of[[0,1.9,3.8,.04],[1.9,0,.04,3.8],[-1.9,0,.04,3.8],[0,-1.9,3.8,.04]])box(g,sx,.05,sz,'#8b5a2b',x,.5,z);return g;}});
// Additional rounded stock and the same feed, gather, save, and inventory mechanics.
Object.assign(PRODS,{wool:{n:'양털',ic:'🧶',sell:9},compost:{n:'퇴비',ic:'🌱',sell:3},goatmilk:{n:'염소 우유',ic:'🥛',sell:7},duckegg:{n:'오리알',ic:'🥚',sell:4}});
for(const [k,n,a,ic,p,col] of [['pigpen','돼지 농장','돼지','🐷','compost','#e99ca1'],['sheepfold','양 목장','양','🐑','wool','#e0ddd0'],['goatpen','염소 목장','염소','🐐','goatmilk','#b99b7d'],['duckpen','오리 농장','오리','🦆','duckegg','#f0c756']]){
 B[k]={cat:'farm',noPlate:1,n,ic,w:4,d:4,job:3,lv:0,info:'먹이를 주고 돌보는 가족 농장'};
 ANIM[k]={a,ic,p,max:5,price:35,per:1};RANCHK[k]=1;ROLES[k]=[['농장주'],['농부',2]];
 MAKE[k]=()=>{const g=new THREE.Group();box(g,7.9,.13,7.9,'#9bb77a',0,.06,0);box(g,3.4,1.8,2.1,'#f3ddbc',-1.6,.96,-2.4);roof(g,3.8,2.5,.72,-1.6,1.85,-2.4,col);
 box(g,.9,1.05,.09,'#775a48',-1.6,.6,-1.32);box(g,2.3,.23,.55,'#a8794f',1.7,.22,-1.0);
 for(let i=-3.7;i<=3.7;i+=1.84)for(const z of [-3.7,3.7])box(g,.12,.9,.12,'#9b8058',i,.51,z);
 for(let i=-3.7;i<=3.7;i+=1.84)for(const x of [-3.7,3.7])box(g,.12,.9,.12,'#9b8058',x,.51,i);
 for(const y of [.4,.8]){for(const x of [-3.7,3.7])box(g,.09,.10,7.4,'#c1a47a',x,y,0);for(const z of [-3.7,3.7])box(g,7.4,.10,.08,'#c1a47a',0,y,z);}
 if(k==='duckpen'){cyl(g,1.16,1.22,.13,'#cdd9b4',2.1,.16,1.8,22);cyl(g,1.03,1.03,.09,'#73b8ca',2.1,.25,1.8,22);}
 return g;};
}
const anOf=o=>o.an||(o.an={n:0,fed:0,ready:0});
const SPOTA={coop:[[-1.6,-.2,1.6,1.6]],dairy:[[-2.5,-.6,2.5,2.5]],apiary:[[0,0,0,0]],pigpen:[[-2.8,-.85,2.8,2.8]],sheepfold:[[-2.8,-.85,2.8,2.8]],goatpen:[[-2.8,-.85,2.8,2.8]],duckpen:[[-2.8,-.85,.9,2.8]]};
const HIVEP=[[-.6,-.4],[.6,-.4],[-.6,.6],[.6,.6]];
function ranchDraw(o){let G=FG.get(o.uid);if(G){farmG.remove(G);G.traverse(m=>{if(m.isMesh&&m.material===VCM)m.geometry.dispose();});FG.delete(o.uid);}if(!built.includes(o)||!RANCHK[o.k])return;
  G=new THREE.Group();G.position.set(o.g.position.x,o.g.position.y+(o.m?o.m.position.y:0),o.g.position.z);G.rotation.y=-o.rot*Math.PI/2;FG.set(o.uid,G);farmG.add(G);
  const a=anOf(o),A=ANIM[o.k],R=hashN;G.userData.anims=[];
  for(let q=0;q<a.n;q++){const m=new THREE.Group();
    // 0.9.7 : 몸 부분을 나눠 움직임 (머리·날개·다리·꼬리)
    const P={};const part=(px,py,pz)=>{const g=new THREE.Group();g.position.set(px,py,pz);m.add(g);return g;};
    if(o.k==='coop'){const body=part(0,0,0);P.body=body;sph(body,.22,q%3===2?'#c8814a':'#fff8eb',0,.24,0,1.15,1,1);sph(body,.07,q%3===2?'#a8653a':'#f4f4f4',-.2,.3,0,1,1.4,.6);
      const hd=part(.15,.3,0);P.head=hd;sph(hd,.135,q%3===2?'#c8814a':'#fff8eb',.02,.08,0);box(hd,.06,.07,.02,'#d6202b',.03,.18,0);box(hd,.03,.05,.02,'#d6202b',.1,-.02,0);
      const bk=new THREE.Mesh(new THREE.ConeGeometry(.03,.08,4),M('#f2a33a'));bk.rotation.z=-Math.PI/2;bk.position.set(.14,.06,0);hd.add(bk);box(hd,.02,.02,.02,'#222222',.08,.09,.06);box(hd,.02,.02,.02,'#222222',.08,.09,-.06);
      P.wl=part(0,.24,.17);box(P.wl,.22,.1,.03,q%3===2?'#b8713a':'#eeeeee',-.02,-.03,0);P.wr=part(0,.24,-.17);box(P.wr,.22,.1,.03,q%3===2?'#b8713a':'#eeeeee',-.02,-.03,0);
      P.l1=part(0,.1,.05);box(P.l1,.02,.12,.02,'#f2a33a',0,-.05,0);P.l2=part(0,.1,-.05);box(P.l2,.02,.12,.02,'#f2a33a',0,-.05,0);}
    else if(o.k==='dairy'){const body=part(0,0,0);P.body=body;const han=q%2===0,coat=han?'#c58a50':'#fff8eb';sph(body,.48,coat,0,.58,0,1.18,.68,.70);if(!han){sph(body,.22,'#403b38',-.16,.64,.19,1,.78,.38);sph(body,.18,'#403b38',.24,.54,-.22,1,.85,.35);}box(body,.16,.1,.2,'#f2c1c1',-.1,.3,0);
      const hd=part(.45,.66,0);P.head=hd;sph(hd,.25,coat,.10,.04,0,1,.94,.95);sph(hd,.17,han?'#ead1a7':'#f2c1c1',.28,-.06,0,.65,.66,1.1);for(const side of [-1,1]){sph(hd,.11,coat,.05,.14,side*.24,.8,.55,1.25);sph(hd,.07,'#f5e2bd',.04,.27,side*.12,.65,1.3,.65);sph(hd,.025,'#513a30',.40,-.04,side*.065);}box(hd,.03,.03,.03,'#222222',.24,.07,.1);box(hd,.03,.03,.03,'#222222',.24,.07,-.1);
      P.tail=part(-.45,.72,0);box(P.tail,.04,.36,.04,'#ffffff',0,-.18,0);box(P.tail,.06,.08,.06,'#2b2b2b',0,-.38,0);
      for(const[n,x,z]of[['l1',-.35,-.14],['l2',-.35,.14],['l3',.32,-.14],['l4',.32,.14]]){P[n]=part(x,.34,z);sph(P[n],.10,coat,0,-.14,0,.7,1.6,.7);box(P[n],.09,.06,.09,'#3a3a3a',0,-.31,0);}}
    else if(['pigpen','sheepfold','goatpen','duckpen'].includes(o.k)){
      const k=o.k,pig=k==='pigpen',sheep=k==='sheepfold',duck=k==='duckpen',coat=pig?'#efa3aa':sheep?'#fff3db':duck?'#fff8df':'#c6a07d',body=part(0,0,0);P.body=body;
      sph(body,duck?.29:.39,coat,0,duck?.34:.49,0,1.25,.85,.94);
      if(sheep)for(let t=0;t<7;t++){const a=t*2.4;sph(body,.21,'#fff5e2',Math.cos(a)*.32,.58+Math.sin(a)*.09,Math.sin(a)*.22);}
      const hd=part(duck?.22:.38,duck?.55:.66,0);P.head=hd;sph(hd,duck?.18:.23,sheep?'#b9a290':coat,.05,.015,0,1,1,1);
      if(pig){sph(hd,.13,'#ed8598',.23,-.035,0,.55,.8,1.15);for(const side of [-1,1])sph(hd,.023,'#8d4655',.30,-.035,side*.055);}
      if(duck){sph(hd,.10,'#e99b3e',.20,-.03,0,1.25,.44,.9);}
      for(const side of [-1,1]){sph(hd,.03,'#303135',.15,.045,side*.13);if(!duck){const ear=sph(hd,.11,pig?'#e98496':coat,-.015,.15,side*.18,.7,1.2,.55);ear.rotation.x=side*.55;if(k==='goatpen')cyl(hd,.025,.045,.21,'#947c61',-.06,.24,side*.10,6);}}
      for(const [n,x,z] of [['l1',-.24,-.17],['l2',-.24,.17],['l3',.23,-.17],['l4',.23,.17]]){P[n]=part(x,duck?.17:.29,z);if(!duck||n==='l1'||n==='l2'){sph(P[n],.075,duck?'#eba13d':coat,0,-.12,0,.72,1.5,.72);sph(P[n],.07,duck?'#eba13d':'#746454',.03,-(duck?.15:.25),0,1.1,.55,.85);}}
      P.tail=part(-.39,.53,0);sph(P.tail,.09,coat,-.06,.04,0,.65,1,.6);
    }
    if(o.k!=='apiary'){const sp=SPOTA[o.k][0],x=sp[0]+(sp[2]-sp[0])*((R(o.uid*31+q*7)%100)/100),z=sp[1]+(sp[3]-sp[1])*((R(o.uid*17+q*13)%100)/100);m.position.set(x,0,z);G.add(m);
      G.userData.anims.push({m,P,x,z,tx:x,tz:z,sp:o.k==='coop'?.55:.28,box:sp,wait:Math.random()*2,act:'',at:0,ph:Math.random()*6,kind:o.k,bld:o});continue;}
    else{const[x,z]=HIVEP[q];box(m,.5,.5,.45,q%2?'#f4efe2':'#f2c400',0,.35,0);box(m,.56,.06,.5,'#8b5a2b',0,.62,0);box(m,.3,.04,.03,'#3a3a3a',0,.15,.24);m.position.set(x,0,z);G.add(m);
      for(let b=0;b<3;b++){const be=new THREE.Mesh(FGEO.flower,M('#2b2b2b'));const bw=new THREE.Mesh(FGEO.flower,M('#f2c400'));bw.scale.setScalar(.8);bw.position.x=.04;be.add(bw);G.add(be);G.userData.anims.push({m:be,bee:1,cx:x,cz:z,ph:q*2+b*2.1,r:.5+b*.2});}continue;}
    const sp=SPOTA[o.k][0],x=sp[0]+(sp[2]-sp[0])*((R(o.uid*31+q*7)%100)/100),z=sp[1]+(sp[3]-sp[1])*((R(o.uid*17+q*13)%100)/100);m.position.set(x,0,z);G.add(m);G.userData.anims.push({m,x,z,tx:x,tz:z,sp:o.k==='coop'?.5:.25,box:sp,wait:0});}
  if(!(o.m&&o.m.userData.mini))farmSign(G,o,`${B[o.k].n}${a.n?` · ${A.a} ${a.n}`:''}`);
  let bt=null;if(a.ready>0)bt=PRODS[A.p].ic;else if(a.n&&!A.months&&!a.fed)bt='🌾';else if(!a.n)bt=A.ic;
  if(bt){const s=new THREE.Sprite(bubble(bt));s.scale.set(1.1,1.1,1);const by=o.k==='dairy'?2.9:1.9;s.position.set(0,by,0);s.renderOrder=5;G.add(s);G.userData.bub=s;G.userData.by=by;}}
// 움직임 : 걷기(다리·몸 흔들) · 쉬면서 하는 짓 (닭 = 모이 쪼기·날개 퍼덕·깡충 · 소 = 풀 뜯기·두리번·음메) · 꼬리는 늘 살랑
//   마을지킴이가 가까이 오면 닭은 졸졸 따라오고 · 먹이를 주면 모두 먹이통으로 · 비 오면 집 쪽으로 · 밤엔 집 앞에 모여 앉음
const HOMEP={coop:[-.9,-.2],dairy:[-1.2,-.6],pigpen:[-1.6,-.85],sheepfold:[-1.6,-.85],goatpen:[-1.6,-.85],duckpen:[-1.6,-.85]},FEEDP={coop:[1.1,-1.0],dairy:[1.4,.4],pigpen:[1.7,-.8],sheepfold:[1.7,-.8],goatpen:[1.7,-.8],duckpen:[.3,-.8]};const _v3=new THREE.Vector3();
function ranchTick(dt,now){const h=(gameMin/60)%24,night=h<6||h>=20,rain=WX(fDay()).rain,t=now/1000;
  for(const[uid,G]of FG){const L=G.userData.anims;if(!L)continue;if(camera.position.distanceToSquared(G.position)>180*180)continue;let hx=null,hz=null;
    if(hero&&L.length&&!L[0].bee){_v3.copy(hero.position);G.worldToLocal(_v3);const b=L[0].box;if(_v3.x>b[0]-2&&_v3.x<b[2]+2&&_v3.z>b[1]-2&&_v3.z<b[3]+2){hx=_v3.x;hz=_v3.z;}}
    for(const a of L){if(a.bee){const tt=t*2+a.ph;a.m.position.set(a.cx+Math.cos(tt)*a.r,.9+Math.sin(tt*2.3)*.15,a.cz+Math.sin(tt)*a.r);a.m.rotation.y=-tt;if(night||rain)a.m.position.y=-5;continue;}
      const P=a.P,ck=a.kind==='coop',o=a.bld,an=o.an||{};
      if(P.tail)P.tail.rotation.x=Math.sin(t*2.2+a.ph)*.35;
      // 목표 고르기
      const fedNow=an.fedAt!=null&&gameMin-an.fedAt<90;let goal=null,fast=1;
      if(night||rain){const hp=HOMEP[a.kind];goal=[hp[0]+Math.cos(a.ph)*.5,hp[1]+.9+Math.sin(a.ph)*.4];}
      else if(fedNow){const fp=FEEDP[a.kind];goal=[fp[0]+Math.cos(a.ph*2)*.45,fp[1]+.5+Math.sin(a.ph*2)*.3];fast=1.8;}
      else if(ck&&hx!=null&&Math.random()<.02*dt*60){goal=[Math.max(a.box[0],Math.min(a.box[2],hx+Math.cos(a.ph)*.5)),Math.max(a.box[1],Math.min(a.box[3],hz+Math.sin(a.ph)*.5))];fast=1.6;a.wait=0;}
      if(goal){a.tx=goal[0];a.tz=goal[1];}
      const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);let walking=false;
      if(d>.06&&(a.wait<=0||goal)){walking=true;a.act='';const st=Math.min(d,a.sp*fast*dt);a.x+=dx/d*st;a.z+=dz/d*st;const ty=Math.atan2(-dz,dx);let dy=ty-a.m.rotation.y;while(dy>Math.PI)dy-=7*Math.PI/3.5;while(dy<-Math.PI)dy+=2*Math.PI;a.m.rotation.y+=dy*Math.min(1,dt*8);}
      else if(!goal){a.wait-=dt;if(a.wait<=0){const b=a.box;a.tx=b[0]+(b[2]-b[0])*Math.random();a.tz=b[1]+(b[3]-b[1])*Math.random();a.wait=1.5+Math.random()*3.5;
          const r=Math.random();a.act=ck?(r<.45?'peck':r<.65?'flap':r<.8?'hop':'look'):(r<.5?'graze':r<.75?'look':r<.9&&a.kind==='dairy'?'moo':'');a.at=0;}}
      a.at+=dt;const sw=Math.sin(t*(ck?16:7)*fast+a.ph);
      // 다리
      if(ck){P.l1.rotation.z=walking?sw*.6:0;P.l2.rotation.z=walking?-sw*.6:0;}else for(const[n,s]of[['l1',1],['l2',-1],['l3',-1],['l4',1]])P[n].rotation.z=walking?sw*.45*s:0;
      // 몸
      let y=walking?Math.abs(sw)*(ck?.035:.02):0,hr=0,hy=0,wing=0;
      if(night&&d<.1){y=ck?-.08:-.12;hr=ck?0:.25;}
      else if(!walking&&a.act==='peck'){hr=Math.max(0,Math.sin(a.at*14))*-0.9;}
      else if(!walking&&a.act==='flap'&&a.at<1.2){wing=Math.abs(Math.sin(a.at*22))*1.1;y=Math.max(y,Math.sin(Math.min(1,a.at/1.2)*Math.PI)*.12);}
      else if(!walking&&a.act==='hop'){y=Math.max(0,Math.sin(a.at*9))*.14;}
      else if(!walking&&a.act==='graze'){hr=-.7+Math.sin(a.at*5)*.08;}
      else if(!walking&&a.act==='look'){hy=Math.sin(a.at*1.8)*.7;}
      else if(!walking&&a.act==='moo'&&a.at<1.4){hr=.35;if(!a.said){a.said=1;mooBubble(G,a);}}
      if(fedNow&&!walking){hr=ck?Math.max(0,Math.sin(a.at*16))*-0.9:-.7+Math.sin(a.at*6)*.1;}
      if(a.act!=='moo')a.said=0;
      a.m.position.set(a.x,y+.10,a.z);P.head.rotation.z=hr;P.head.rotation.y=hy;if(P.wl){P.wl.rotation.x=-wing;P.wr.rotation.x=wing;}}}
  for(let k=MOO.length-1;k>=0;k--){const b=MOO[k];b.t+=dt;b.s.position.y+=dt*.4;b.s.material.opacity=Math.max(0,1-b.t/1.6);if(b.t>1.6){b.s.parent&&b.s.parent.remove(b.s);MOO.splice(k,1);}}}
const MOO=[],MOOC={};function mooBubble(G,a){const t=a.kind==='coop'?'꼬꼬':'음메~';if(!MOOC[t]){const cv=document.createElement('canvas');cv.width=160;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#fff';g.beginPath();g.roundRect?g.roundRect(4,4,152,52,24):g.rect(4,4,152,52);g.fill();g.fillStyle='#4a2e12';g.font='bold 30px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,80,31);MOOC[t]=new THREE.CanvasTexture(cv);}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:MOOC[t],transparent:true}));s.scale.set(.9,.36,1);s.position.set(a.x,a.kind==='coop'?.7:1.3,a.z);s.renderOrder=6;G.add(s);MOO.push({s,t:0});}
function ranchNewDay(D){const m=fMon(D);for(const o of built){if(!RANCHK[o.k]||!o.an||!o.an.n)continue;const a=o.an,A=ANIM[o.k];
    if(A.months){if(A.months.includes(m))a.ready=Math.min(a.n*6,a.ready+a.n);}else if(a.fed)a.ready=Math.min(a.n*6,a.ready+a.n*(a.fed>=2?2:1));a.fed=0;ranchDraw(o);}}
function ranchBuy(o){const a=anOf(o),A=ANIM[o.k];if(a.n>=A.max)return toast(`더 들일 자리가 없어요 (최대 ${A.max})`);if(!FREE&&FARM.gold<A.price)return toast(`돈이 모자라요 · ${A.price}원`);if(!heroNear(o))return toast('마을지킴이가 가까이 가야 해요');
  if(!FREE)FARM.gold-=A.price;a.n++;toast(`${A.ic} ${A.a}${o.k==='dairy'?'를':'을'} 들였어요!`);sfx('build');ranchDraw(o);}
function ranchFeed(o){const a=anOf(o),A=ANIM[o.k];if(!a.n||A.months)return;if(a.fed>=2)return toast('오늘은 벌써 먹이를 줬어요');if(!heroNear(o))return toast('마을지킴이가 가까이 가야 먹이를 줄 수 있어요');
  a.fed=2;a.fedAt=gameMin;toast(`🌾 먹이를 줬어요! 내일 ${PRODS[A.p].n}${A.p==='egg'?'이':'가'} 넉넉히 나와요`);sfx('click');ranchDraw(o);}
function ranchCollect(o){const a=anOf(o),A=ANIM[o.k],P=PRODS[A.p];if(!a.ready)return;if(!heroNear(o))return toast('마을지킴이가 가까이 가야 모을 수 있어요');
  FARM.inv[A.p]=(FARM.inv[A.p]||0)+a.ready;toast(`🧺 ${P.ic} ${P.n} ${a.ready}개를 모았어요!`);sfx('coin');if(!FARM.dex[A.p]){FARM.dex[A.p]=1;news(`처음으로 모았어요 · ${P.n}`,P.ic);}a.ready=0;ranchDraw(o);}
function ranchPanelHTML(o){const a=anOf(o),A=ANIM[o.k],P=PRODS[A.p];let h=`<div class="fm">`+row('💰 가진 돈',goldText())+row(`${A.ic} ${A.a}`,`${a.n} / ${A.max}${a.n<A.max?` · 한 ${o.k==='apiary'?'통':'마리'} ${A.price}원`:''}`);
  if(A.months)h+=row('꿀',A.months.includes(fMon(fDay()))?'🌼 꽃 피는 철 · 날마다 꿀이 모여요':'❄ 꽃이 없어 쉬어요 (4~10월에 모아요)');
  else if(a.n)h+=row('먹이',a.fed>=2?'🌾 마을지킴이가 줬어요 (내일 넉넉히)':a.fed?'🌾 농부가 줬어요':'😋 배고파요');
  h+=row(`${P.ic} 모인 ${P.n}`,`${a.ready}개`)+row('🧺 창고',invText());
  if(!heroNear(o))h+=`<div class="why">마을지킴이가 가까이 있어야 들이고 · 먹이 주고 · 모을 수 있어요${TOUCH.t(' (가까이에서 E 키)','')}</div>`;
  h+=`<div class="why" style="font-size:12px">${A.months?'꿀벌은 먹이를 안 줘도 돼요 · 꽃 피는 철에 날마다 통 하나에 꿀 1개':'먹이는 하루에 한 번 · 마을지킴이가 주면 다음 날 2개씩 · 오후 5시까지 안 주면 일하는 사람이 줘서 1개씩'}</div></div>`;return h;}
function ranchActs(o){const a=anOf(o),A=ANIM[o.k];let s='';if(!heroNear(o))s+='<button id="fGo">🏃 가까이 가기</button>';if(a.ready)s+=`<button id="rC">🧺 모으기</button>`;
  if(a.n&&!A.months&&a.fed<2)s+='<button id="rF">🌾 먹이 주기</button>';if(a.n<A.max)s+=`<button id="rB">${A.ic} 들이기</button>`;return s;}
{const _si=showInfo;showInfo=function(s){_si(s);if(!s||!RANCHK[s.k]||s.res||s.car)return;iB.insertAdjacentHTML('afterbegin',ranchPanelHTML(s));iA.insertAdjacentHTML('afterbegin',ranchActs(s));
  const on=(id,fn)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{fn();showInfo(s);};};on('fGo',()=>heroTo(s));on('rC',()=>ranchCollect(s));on('rF',()=>ranchFeed(s));on('rB',()=>ranchBuy(s));};}
{const _ab=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab(k,i0,j0,rot,anim);if(o&&RANCHK[k])ranchDraw(o);return o;};
 const _mv=moveBuilt;moveBuilt=function(o){if(RANCHK[o.k]&&o.an&&o.an.n)FARM.movingA={k:o.k,an:o.an};_mv(o);};
 const _ab2=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab2(k,i0,j0,rot,anim);if(o&&FARM.movingA&&FARM.movingA.k===k&&!LOADING){o.an=FARM.movingA.an;FARM.movingA=null;ranchDraw(o);}return o;};}
// 하루 · 오후 5시 · 움직임
{const _nd=farmNewDay;farmNewDay=function(D){_nd(D);ranchNewDay(D);};
 const _ft=farmTick;farmTick=function(dt,now){_ft(dt,now);const D=fDay(),h=(gameMin/60)%24;if(h>=17&&FARM.fDay!==D){FARM.fDay=D;for(const o of built)if(RANCHK[o.k]&&o.an&&o.an.n&&!ANIM[o.k].months&&!o.an.fed&&o.staff&&o.staff.length){o.an.fed=1;o.an.fedAt=gameMin;ranchDraw(o);}}ranchTick(dt,now);};}
// E 키 : 축사도 (모으기 → 먹이)
addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.target.tagName==='INPUT'||!hero)return;let best=null,bd=1e9;for(const o of built){if(!RANCHK[o.k])continue;const d=Math.hypot(hero.position.x-fCenter(o).x,hero.position.z-fCenter(o).z);if(d<bd&&heroNear(o)){bd=d;best=o;}}
  if(!best)return;const a=anOf(best);if(a.ready)ranchCollect(best);else if(a.n&&!ANIM[best.k].months&&a.fed<2)ranchFeed(best);else showInfo(best);if(sel===best)showInfo(best);});

// ════════════════════════════════════════════════════════════════
// 0.9.9 : 건물 창의 「사는 사람들 · 일하는 사람들」 이름을 누르면 → 그 사람에게 카메라가 가까이 가고 머리 위에 빨간 화살표
//   걷는 중이면 따라가며 화살표도 같이 · 건물 안에 있으면 그 건물 위에 화살표 (6초 뒤 사라짐)
// ════════════════════════════════════════════════════════════════
let PIN=null;const pinMat=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#e53935';g.strokeStyle='#ffffff';g.lineWidth=5;
  g.beginPath();g.moveTo(10,8);g.lineTo(54,8);g.lineTo(54,46);g.lineTo(32,88);g.lineTo(10,46);g.closePath();g.fill();g.stroke();return new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false});})();
function goRes(r){goNews({tg:{res:r.id}});const off=camera.position.clone().sub(controls.target);off.setLength(Math.min(off.length(),26));camera.position.copy(controls.target).add(off);
  if(PIN)scene.remove(PIN.s);const s=new THREE.Sprite(pinMat);s.scale.set(.9,1.35,1);s.renderOrder=9;scene.add(s);PIN={s,r,t:0,at:controls.target.clone()};}
{const _fx2=fxFrame;fxFrame=function(dt,now){_fx2(dt,now);if(!PIN)return;PIN.t+=dt;if(PIN.t>6){scene.remove(PIN.s);PIN=null;return;}
  let x=PIN.at.x,y=PIN.at.y+4,z=PIN.at.z;const w=drawn.find(d=>d.r===PIN.r);if(w){x=w.x;z=w.z;y=surfY(w.x,w.z)+2.4;}else{const o=built.find(o=>o.g&&Math.hypot(o.g.position.x-x,o.g.position.z-z)<.5);if(o){const bb=new THREE.Box3().setFromObject(o.g);y=bb.max.y+1.2;}}
  PIN.s.position.set(x,y+Math.abs(Math.sin(now/220))*.5,z);PIN.s.material.opacity=PIN.t>5?6-PIN.t:1;};}
