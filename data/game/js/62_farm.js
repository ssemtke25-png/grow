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
  field:{cat:'farm',n:'밭',ic:'🟫',w:2,d:2,job:2,lv:0,info:'씨앗을 심고 물을 주면 자라요 · 계절마다 심는 작물이 달라요'},
  greenhouse:{cat:'farm',n:'비닐하우스',ic:'⛺',w:3,d:2,job:2,lv:0,info:'겨울에도 키울 수 있어요 · 딸기는 여기서만'},
  paddy:{cat:'farm',n:'논',ic:'🌾',w:3,d:3,job:3,lv:0,info:'벼를 키워요 (5~6월 심기) · 물이 차 있어 물 주기는 안 해도 돼요'},
  orchard:{cat:'farm',n:'과수원',ic:'🌳',w:3,d:3,job:3,lv:0,info:'묘목을 심으면 해마다 열매가 열려요 · 물 주기는 안 해도 돼요'},
  farmshop:{cat:'farm',n:'로컬푸드 직매장',ic:'🧺',w:2,d:2,job:6,lv:0,info:'거둔 농산물을 여기서 팔아요'}});
Object.assign(ROLES,{field:[['농장주'],['농부',1]],greenhouse:[['농장주'],['농부',1]],paddy:[['농장주'],['농부',1]],orchard:[['농장주'],['농부',1],['과수원 관리인',1]],farmshop:[['점장'],['매장 직원',3],['계산 직원',2]]});
const FARMK={field:1,greenhouse:1,paddy:1,orchard:1};

Object.assign(MAKE,{
  field(){const g=new THREE.Group();box(g,3.9,.12,3.9,'#8a6646',0,.06,0);for(const z of[-1.2,-.4,.4,1.2])box(g,3.4,.1,.42,'#9b7653',0,.16,z);
    for(const[x,z]of[[-1.9,-1.9],[1.9,-1.9],[-1.9,1.9],[1.9,1.9],[0,-1.9],[-1.9,0],[1.9,0]])box(g,.1,.5,.1,'#8b5a2b',x,.3,z);
    for(const[x,z,sx,sz]of[[0,-1.9,3.8,.05],[-1.9,0,.05,3.8],[1.9,0,.05,3.8]])box(g,sx,.06,sz,'#8b5a2b',x,.45,z);box(g,.5,.35,.05,'#c8a165',1.3,.55,1.95);return g;},
  greenhouse(){const g=new THREE.Group();box(g,5.9,.12,3.9,'#8a6646',0,.06,0);for(const z of[-1.1,0,1.1])box(g,5.2,.1,.5,'#9b7653',0,.16,z);
    for(let q=0;q<5;q++){const x=-2.8+q*1.4;for(let a=0;a<=8;a++){const t=a/8*Math.PI,y=Math.sin(t)*1.8,z=Math.cos(t)*1.85;box(g,.06,.06,.06,'#d0d6dc',x,y+.1,z);}
      const r=new THREE.Mesh(new THREE.TorusGeometry(1.85,.04,4,16,Math.PI),M('#d0d6dc'));r.rotation.y=Math.PI/2;r.position.set(x,.1,0);g.add(r);}
    box(g,5.8,.06,.06,'#d0d6dc',0,1.9,0);return g;},
  paddy(){const g=new THREE.Group();box(g,5.9,.1,5.9,'#7a6a4a',0,.05,0);box(g,5.4,.04,5.4,'#6fa7c2',0,.13,0);
    for(const[x,z,sx,sz]of[[0,-2.8,5.9,.3],[0,2.8,5.9,.3],[-2.8,0,.3,5.9],[2.8,0,.3,5.9]])box(g,sx,.22,sz,'#8c9a5a',x,.11,z);return g;},
  orchard(){const g=new THREE.Group();box(g,5.9,.1,5.9,'#86b86e',0,.05,0);for(let q=0;q<3;q++)box(g,5.2,.02,.5,'#a4875e',0,.11,-1.8+q*1.8);
    for(const[x,z]of[[-2.9,-2.9],[2.9,-2.9],[-2.9,2.9],[2.9,2.9]])box(g,.12,.8,.12,'#8b5a2b',x,.4,z);
    for(const[x,z,sx,sz]of[[0,-2.9,5.8,.05],[-2.9,0,.05,5.8],[2.9,0,.05,5.8]])box(g,sx,.06,sz,'#8b5a2b',x,.7,z);return g;},
  farmshop(){const g=new THREE.Group();box(g,3.6,2.2,2.6,'#f4efe2',0,1.1,-.4);box(g,3.9,.3,3,'#6b8e3a',0,2.35,-.4);
    for(let q=0;q<6;q++)box(g,.6,.08,.9,q%2?'#ffffff':'#6b8e3a',-1.5+q*.6,1.9,1.15).rotation.x=.35;
    txtPlane(g,'로컬푸드 직매장',2.8,.5,'#6b8e3a','#ffffff',0,2.65,.92);box(g,1.2,1.6,.06,'#9ec7e8',0,.8,.92);
    for(const[x,c]of[[-1.3,'#d9302c'],[-.75,'#f2c400'],[.75,'#e53935'],[1.3,'#2f7d32']]){box(g,.45,.3,.45,'#b07a44',x,.15,1.4);sph(g,.16,c,x,.38,1.4,1,.7,1);}return g;}});

// ── 상태 ──
const FARM={gold:300,inv:{},dex:{},day:-1};
const farmG=new THREE.Group();scene.add(farmG);
const fmOf=o=>o.fm||(o.fm={c:null,age:0,w:0,ripe:false,hy:-1});
const fDay=()=>Math.floor(gameMin/1440),fMon=d=>GD(d).m,fYear=d=>Math.floor(d/84);
const isFarm=o=>o&&FARMK[o.k];
function canPlant(o,c){const C=CROPS[c],m=fMon(fDay());
  if(o.k==='paddy')return C.paddy?(C.m.includes(m)?'':`${C.m.join('·')}월에 심어요`):'논에는 벼만 심어요';
  if(o.k==='orchard')return C.tree?'':'과수원에는 나무만 심어요';
  if(C.tree||C.paddy)return o.k==='greenhouse'?'비닐하우스에는 채소·과일 씨앗만':'밭에는 못 심어요';
  if(o.k==='greenhouse')return '';
  if(C.gh)return '비닐하우스에서만 키워요';
  return C.m.includes(m)?'':`${C.m.join('·')}월에 심어요`;}
const stageOf=o=>{const f=o.fm;if(!f||!f.c)return-1;const C=CROPS[f.c];if(C.tree)return f.age<TREE_GROW?(f.age<3?1:2):(f.ripe?4:3);if(f.ripe)return 4;const r=f.age/C.d;return r<=0?0:r<.34?1:r<.67?2:3;};
const needsWater=o=>{const f=o.fm;return f&&f.c&&!f.ripe&&(o.k==='field'||o.k==='greenhouse');};

// ── 하루가 지날 때 ──
function farmNewDay(D){for(const o of built){if(!isFarm(o)||!o.fm||!o.fm.c)continue;const f=o.fm,C=CROPS[f.c],m=fMon(D);
    if(C.tree){if(f.age<TREE_GROW)f.age++;else if(C.fruit.includes(m)&&f.hy!==fYear(D)&&!f.ripe)f.ripe=true;}
    else if(!f.ripe){let g=o.k==='paddy'?1:f.w;const winter=(m===12||m<=2)&&o.k==='field'&&!C.m.includes(m);if(winter)g=0;f.age=Math.min(C.d,f.age+g);if(f.age>=C.d)f.ripe=true;}
    f.w=0;if(needsWater(o)&&o.k==='field'&&WX(D).rain)f.w=1;   // 비 오는 날 : 밭은 저절로 촉촉
    farmDraw(o);}}
// 본보기 마을 : 바깥쪽 길가에 농사 마을 한 곳 (자라는 단계가 다 보이게)
function demoFarm(){FARM.demoDone=1;const want=[['field','melon',2],['field','pepper',1],['field','potato',3],['greenhouse','strawberry',9],['paddy','rice',4],['orchard','apple',9],['farmshop']];
  const ids=Object.values(RR).filter(R=>R.path&&R.path.length>20&&R.type!=='alley').sort((a,b)=>{const c=R=>{const p=R.path[Math.floor(R.path.length/2)];return -Math.hypot(p[0],p[1]);};return c(a)-c(b);});
  for(const R of ids){const placed=[];for(const[k,c,st]of want){let o=null;for(let n=2;n<R.path.length-2&&!o;n++){const[pi,pj]=R.path[n];for(const[di,dj,rot]of[[0,-B[k].d,0],[0,R.w,2],[-B[k].w,0,1],[R.w,0,3]]){if(o)break;const i=pi+di,j=pj+dj;if(Math.hypot(i,j)<40)continue;if(!check(k,i,j,rot).bad)o=addBuilt(k,i,j,rot,false);}}
      if(o){placed.push(o);if(c){const C=CROPS[c],f=fmOf(o);f.c=c;if(C.tree){f.age=TREE_GROW;f.ripe=st>=9;}else{f.age=st>=9?C.d:Math.min(C.d-1,st);f.ripe=st>=9;}f.w=st===1?2:0;farmDraw(o);}}}
    if(placed.length>=5)break;for(const o of placed)removeBuilt(o),scene.remove(o.g);}}
function farmTick(dt,now){if(DEMO&&!FARM.demoDone&&built.length)demoFarm();const D=fDay();if(FARM.day<0)FARM.day=D;if(D!==FARM.day){const n=Math.min(30,D-FARM.day);for(let q=n-1;q>=0;q--)farmNewDay(D-q);FARM.day=D;}
  // 오후 5시 : 아직 목마른 밭은 일하는 농부가 물을 줌 (1칸)
  const h=(gameMin/60)%24;if(h>=17&&FARM.wDay!==D){FARM.wDay=D;for(const o of built)if(needsWater(o)&&!o.fm.w&&o.staff&&o.staff.length){o.fm.w=1;farmDraw(o);}}
  for(const[uid,G]of FG){const s=G.userData.bub;if(s)s.position.y=G.userData.by+Math.sin(now/300)*.12;}}

// ── 그리기 ──
const FG=new Map(),FGEO={sprout:new THREE.ConeGeometry(.09,.25,5),leaf:new THREE.SphereGeometry(.2,7,5),fruit:new THREE.SphereGeometry(.11,7,5),blade:new THREE.ConeGeometry(.05,.55,4),trunk:new THREE.CylinderGeometry(.1,.14,1,6),crown:new THREE.SphereGeometry(.8,9,7),flower:new THREE.SphereGeometry(.05,5,4)};
const wetM=M('#5a3e28'),coverM=new THREE.MeshStandardMaterial({color:'#f4f8fb',transparent:true,opacity:.32,roughness:.3,side:THREE.DoubleSide,depthWrite:false});
const BUBC={};function bubble(t){if(BUBC[t])return BUBC[t];const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle='#ffffff';g.beginPath();g.arc(64,58,52,0,7);g.fill();g.beginPath();g.moveTo(48,100);g.lineTo(64,124);g.lineTo(80,100);g.fill();
  g.font='64px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,62);return BUBC[t]=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false});}
function plotSpots(o){if(o.k==='field'){const L=[];for(const z of[-1.2,-.4,.4,1.2])for(const x of[-1.2,-.4,.4,1.2])L.push([x,z]);return L;}
  if(o.k==='greenhouse'){const L=[];for(const z of[-1.1,0,1.1])for(let q=0;q<6;q++)L.push([-2.3+q*.92,z]);return L;}
  if(o.k==='paddy'){const L=[];for(let a=0;a<8;a++)for(let b=0;b<8;b++)L.push([-2.3+a*.66,-2.3+b*.66]);return L;}
  return[[-1.8,-1.8],[0,-1.8],[1.8,-1.8],[-1.8,1.4],[0,1.4],[1.8,1.4]];}
function farmDraw(o){let G=FG.get(o.uid);if(G){farmG.remove(G);FG.delete(o.uid);}if(!built.includes(o)||!isFarm(o))return;
  G=new THREE.Group();G.position.set(o.g.position.x,o.g.position.y+(o.m?o.m.position.y:0),o.g.position.z);G.rotation.y=-o.rot*Math.PI/2;FG.set(o.uid,G);farmG.add(G);
  const f=fmOf(o),C=f.c&&CROPS[f.c],s=stageOf(o),add=(geo,mat,x,y,z,sc=1)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.setScalar(sc);G.add(m);return m;};
  if(o.k==='greenhouse'){const c=new THREE.Mesh(new THREE.CylinderGeometry(1.85,1.85,5.8,14,1,true,0,Math.PI),coverM);c.rotation.z=Math.PI/2;c.rotation.x=-Math.PI/2;c.position.y=.1;c.renderOrder=2;G.add(c);}
  if(f.w&&needsWater(o)){const w=o.k==='field'?3.6:5.4,d=o.k==='field'?3.6:3.5;const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),wetM);p.rotation.x=-Math.PI/2;p.position.y=.215;G.add(p);}
  if(C){const leafM=M(o.k==='paddy'&&s===4?'#d9b44a':o.k==='paddy'?'#6fbf4a':'#4e9a3a'),frM=M(C.col);
    for(const[x,z]of plotSpots(o)){
      if(C.tree){const big=f.age>=TREE_GROW,sc=big?1:.35+f.age/TREE_GROW*.5;add(FGEO.trunk,M('#7a5230'),x,.6*sc+.1,z,sc);add(FGEO.crown,M(f.c==='grape'?'#5f9a3c':'#4f9a45'),x,1.45*sc+.1,z,sc);
        if(s===4)for(let q=0;q<7;q++){const a=q*0.9,r=.62;add(FGEO.fruit,frM,x+Math.cos(a)*r,1.3+((q%3)-1)*.25,z+Math.sin(a)*r,1.3);}
        else if(big&&C.fruit.includes(fMon(fDay())))for(let q=0;q<5;q++)add(FGEO.flower,M('#ffffff'),x+Math.cos(q)*.7,1.6,z+Math.sin(q)*.7);continue;}
      if(o.k==='paddy'){if(s<1)continue;const h=s===1?.4:s===2?.7:1;for(const[a,b]of[[0,0],[.12,.05],[-.1,.08]]){const m=add(FGEO.blade,leafM,x+a,.15+.27*h,z+b);m.scale.set(1,h,1);}continue;}
      const y=.22;if(s===0){add(FGEO.flower,M('#5a3e28'),x,y,z);continue;}
      if(s===1){add(FGEO.sprout,leafM,x,y+.12,z);continue;}
      add(FGEO.leaf,leafM,x,y+.15,z,s===2?.7:1);
      if(s===3)add(FGEO.flower,M(f.c==='potato'?'#e8d9f5':'#ffffff'),x,y+.38,z);
      if(s===4){const big=f.c==='watermelon'||f.c==='melon'||f.c==='cabbage';if(f.c==='cabbage'||f.c==='spinach'||f.c==='lettuce')add(FGEO.leaf,frM,x,y+.2,z,1.15);else if(big)add(FGEO.fruit,frM,x+.15,y+.12,z+.15,2.2);else for(const[a2,b2]of[[.2,.1],[-.15,.18],[.05,-.21]])add(FGEO.fruit,frM,x+a2,y+.12,z+b2,1.1);}}}
  let bt=null;if(s===4)bt=C.ic;else if(needsWater(o)&&!f.w)bt='💧';else if(!f.c&&(o.k!=='field'||canPlant(o,'potato')===''||canPlant(o,'lettuce')===''||canPlant(o,'spinach')===''))bt='🌱';
  if(bt){const sp=new THREE.Sprite(bubble(bt));sp.scale.set(1.1,1.1,1);const by=o.k==='greenhouse'?2.8:o.k==='orchard'?3:1.8;sp.position.set(0,by,0);sp.renderOrder=5;G.add(sp);G.userData.bub=sp;G.userData.by=by;}}
function farmDrawAll(){for(const[uid,G]of FG){farmG.remove(G);}FG.clear();for(const o of built)if(isFarm(o))farmDraw(o);}

// 건물이 생기고 없어질 때 따라 그리기
{const _ab=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab(k,i0,j0,rot,anim);if(o&&FARMK[k])farmDraw(o);return o;};
 const _rb=removeBuilt;removeBuilt=function(o){_rb(o);const G=FG.get(o&&o.uid);if(G){farmG.remove(G);FG.delete(o.uid);}};}

// ── 마을지킴이 가까이? ──
const fCenter=o=>o.g.position,heroNear=(o,r)=>hero&&Math.hypot(hero.position.x-fCenter(o).x,hero.position.z-fCenter(o).z)<(r||((Math.max(B[o.k].w,B[o.k].d)*CS)/2+3.5));
function heroTo(o){if(!hero)return;const p=fCenter(o),r=(B[o.k].d*CS)/2+1.2,a=-o.rot*Math.PI/2,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;hero.position.set(x,groundAt(x,z),z);
  follow=true;if(typeof bFollow!=='undefined')bFollow.classList.add('on');toast('마을지킴이가 달려왔어요 🏃');}

// ── 하는 일 ──
function farmWater(o){const f=fmOf(o);if(!needsWater(o))return;if(f.w>=2)return toast('오늘은 벌써 물을 줬어요');if(!heroNear(o))return toast('마을지킴이가 가까이 가야 물을 줄 수 있어요');
  f.w=2;sfx&&sfx('click');toast(`💧 물을 줬어요! 오늘은 쑥쑥 자라요`);farmDraw(o);}
function farmPlant(o,c){const f=fmOf(o),C=CROPS[c];if(f.c)return;const why=canPlant(o,c);if(why)return toast(why);if(FARM.gold<C.seed)return toast(`돈이 모자라요 · ${C.seed}원 필요해요 (지금 ${FARM.gold}원)`);
  if(!heroNear(o))return toast('마을지킴이가 가까이 가야 심을 수 있어요');FARM.gold-=C.seed;Object.assign(f,{c,age:0,w:0,ripe:false,hy:-1});
  if(o.k==='paddy')f.w=1;toast(`${C.ic} ${C.n} ${C.tree?'묘목':'씨앗'}을 심었어요${needsWater(o)?' · 물을 주세요 💧':''}`);sfx&&sfx('dig');farmDraw(o);}
function farmHarvest(o){const f=fmOf(o),C=f.c&&CROPS[f.c];if(!C||!f.ripe)return;if(!heroNear(o))return toast('마을지킴이가 가까이 가야 거둘 수 있어요');
  const staffed=o.staff&&o.staff.length>=B[o.k].job,n=C.yld+(staffed?Math.ceil(C.yld*.25):0);FARM.inv[f.c]=(FARM.inv[f.c]||0)+n;
  const first=!FARM.dex[f.c];FARM.dex[f.c]=1;
  if(C.tree){f.ripe=false;f.hy=fYear(fDay());}else{f.c=null;f.age=0;f.ripe=false;f.w=0;}
  toast(`🧺 ${C.ic} ${C.n} ${n}개를 거뒀어요!${staffed?' (농부가 도와서 더 많이)':''}`);sfx&&sfx('coin');
  if(first&&C.from)news(`경북 특산물 도감에 새로 올라갔어요 · ${C.n} (${C.from})`,C.ic);else if(first)news(`처음으로 거뒀어요 · ${C.n}`,C.ic);farmDraw(o);}
function farmSell(){let t=0,n=0;for(const[c,k]of Object.entries(FARM.inv)){if(!k)continue;t+=k*CROPS[c].sell;n+=k;FARM.inv[c]=0;}if(!n)return toast('팔 농산물이 없어요 · 밭에서 거둬 오세요');
  FARM.gold+=t;toast(`💰 ${n}개를 팔아 ${t.toLocaleString()}원을 벌었어요`);sfx&&sfx('coin');news(`로컬푸드 직매장에 우리 마을 농산물 ${n}개가 나왔어요`,'🧺');}

// ── 정보 창 ──
const invText=()=>{const L=Object.entries(FARM.inv).filter(([c,k])=>k>0).map(([c,k])=>`${CROPS[c].ic} ${CROPS[c].n} ${k}`);return L.length?L.join(' · '):'비어 있어요';};
// 도감 : 시군은 경북 직제순 (포항 경주 김천 안동 구미 영주 영천 상주 문경 경산 의성 청송 영양 영덕 청도 고령 성주 칠곡 예천 봉화 울진 울릉)
function dexHTML(){const L=Object.entries(CROPS).filter(([c,C])=>C.from);const got=L.filter(([c])=>FARM.dex[c]).length;
  return `<div class="sub">📖 경북 특산물 도감 (${got} / ${L.length})</div>`+L.map(([c,C])=>`<div class="row"><span>${FARM.dex[c]?C.ic+' '+C.n:'❔ ？？？'}</span><b>${FARM.dex[c]?C.from:'아직 못 거뒀어요'}</b></div>`).join('');}
function farmPanelHTML(o){const f=fmOf(o),C=f.c&&CROPS[f.c],s=stageOf(o),m=fMon(fDay());let h=`<div class="fm">`;
  h+=row('💰 가진 돈',`${FARM.gold.toLocaleString()}원`);
  if(!C){h+=`<div class="sub">${o.k==='orchard'?'묘목 고르기':'씨앗 고르기'} (지금 ${m}월)</div><div class="seeds">`;
    for(const[c,K]of Object.entries(CROPS)){const why=canPlant(o,c);if(why&&(o.k==='paddy'?!K.paddy:o.k==='orchard'?!K.tree:(K.tree||K.paddy)))continue;
      h+=`<button data-c="${c}" ${why?'disabled':''} title="${why}">${K.ic} ${K.n}<small>${K.seed}원 · ${K.tree?`${TREE_GROW}일 뒤 해마다 ${K.fruit.join('·')}월`:`${K.d}일`}${why?` · ${why}`:''}</small></button>`;}
    h+=`</div>`;if(o.k==='field'&&(m===12||m<=2))h+=`<div class="why">겨울엔 시금치만 밭에서 자라요 · 다른 작물은 비닐하우스에서 키워 보세요</div>`;}
  else{const stN=['씨앗','싹','잎','꽃','다 자람'][s]||'';
    h+=row('심은 것',`${C.ic} ${C.n}${C.from?` <small>(${C.from})</small>`:''}`);
    if(C.tree)h+=row('나무',f.age<TREE_GROW?`묘목 · ${f.age} / ${TREE_GROW}일`:f.ripe?'열매가 익었어요!':`다 큰 나무 · 열매는 ${C.fruit.join('·')}월`);
    else h+=row('자람',`${stN} · ${f.age} / ${C.d}일`)+`<div class="wbar"><i style="width:${Math.round(f.age/C.d*100)}%"></i></div>`;
    if(needsWater(o))h+=row('물',f.w>=2?'💧 마을지킴이가 줬어요 (쑥쑥)':f.w?(WX(fDay()).rain?'🌧 비가 와서 촉촉해요':'💧 농부가 줬어요'):'🥵 목말라요');}
  h+=row('🧺 창고',invText());
  if(!heroNear(o))h+=`<div class="why">마을지킴이가 가까이 있어야 심고 · 물 주고 · 거둘 수 있어요 (가까이에서 E 키)</div>`;
  h+=`<div class="why" style="font-size:12px">물은 하루에 한 번 · 마을지킴이가 주면 하루에 2일치 자라요 · 비 오는 날과 농부가 준 날은 1일치 · 오후 5시까지 물이 없으면 일하는 농부가 줘요</div></div>`;return h;}
function farmActs(o){const f=fmOf(o),near=heroNear(o);let a='';if(!near)a+='<button id="fGo">🏃 가까이 가기</button>';
  if(f.ripe)a+='<button id="fHv">🧺 거두기</button>';else if(needsWater(o)&&f.w<2)a+='<button id="fW">💧 물 주기</button>';
  if(f.c&&!f.ripe)a+='<button id="fRm">🗑 뽑기</button>';return a;}
function farmBind(o){const re=()=>showInfo(o);const on=(id,fn)=>{const e=document.getElementById(id);if(e)e.onclick=()=>{fn();re();};};
  on('fGo',()=>heroTo(o));on('fHv',()=>farmHarvest(o));on('fW',()=>farmWater(o));on('fRm',()=>{const f=fmOf(o);f.c=null;f.age=0;f.ripe=false;toast('뽑았어요');farmDraw(o);});
  iB.querySelectorAll('.seeds button').forEach(b=>b.onclick=()=>{farmPlant(o,b.dataset.c);re();});}
{const _si=showInfo;showInfo=function(s){_si(s);if(!s||!B[s.k]||s.res||s.car)return;
  if(isFarm(s)){iB.insertAdjacentHTML('afterbegin',farmPanelHTML(s));iA.insertAdjacentHTML('afterbegin',farmActs(s));farmBind(s);}
  else if(s.k==='farmshop'){iB.insertAdjacentHTML('afterbegin',`<div class="fm">${row('💰 가진 돈',`${FARM.gold.toLocaleString()}원`)}${row('🧺 창고',invText())}${Object.entries(FARM.inv).filter(([c,k])=>k>0).map(([c,k])=>row(`${CROPS[c].ic} ${CROPS[c].n} ${k}개 × ${CROPS[c].sell}원`,`${(k*CROPS[c].sell).toLocaleString()}원`)).join('')}${dexHTML()}</div>`);
    iA.insertAdjacentHTML('afterbegin','<button id="fSell">💰 다 팔기</button>');document.getElementById('fSell').onclick=()=>{if(!o_road(s))return toast('길에 붙여야 문을 열어요');farmSell();showInfo(s);};}};}
const o_road=o=>!!o.road;

// E 키 : 가장 가까운 밭에서 할 일 (거두기 → 물 주기 → 정보)
addEventListener('keydown',e=>{if(e.code!=='KeyE'||e.target.tagName==='INPUT'||!hero)return;let best=null,bd=1e9;for(const o of built){if(!isFarm(o))continue;const d=Math.hypot(hero.position.x-fCenter(o).x,hero.position.z-fCenter(o).z);if(d<bd&&heroNear(o)){bd=d;best=o;}}
  if(!best)return toast('가까이에 밭이 없어요');const f=fmOf(best);if(f.ripe)farmHarvest(best);else if(needsWater(best)&&f.w<2)farmWater(best);else showInfo(best);if(sel===best)showInfo(best);});

// 매 장면
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);farmTick(dt,now);};}
// 저장 · 불러오기 (80_main 이 부름)
function farmSave(){const p={};for(const o of built)if(isFarm(o)&&o.fm&&o.fm.c)p[`${o.k},${o.i0},${o.j0}`]=o.fm;return{g:FARM.gold,i:FARM.inv,x:FARM.dex,p};}
function farmLoad(s){if(!s)return;FARM.gold=s.g??300;FARM.inv=s.i||{};FARM.dex=s.x||{};for(const o of built){const f=s.p&&s.p[`${o.k},${o.i0},${o.j0}`];if(f&&isFarm(o)){o.fm=f;farmDraw(o);}}}
// 스타일
{const st=document.createElement('style');st.textContent=`.fm .seeds{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 0}.fm .seeds button{text-align:left;padding:5px 6px;font-size:14px;border:1px solid #c9ced6;background:#fff;cursor:pointer}
.fm .seeds button small{display:block;color:#666;font-size:11px}.fm .seeds button:disabled{opacity:.45;cursor:default}.fm .seeds button:not(:disabled):hover{background:#eef6e8}.fm{border-bottom:1px solid #ddd;padding-bottom:6px;margin-bottom:6px}`;document.head.appendChild(st);}
// 옮기기 : 심어 둔 작물도 같이 옮김 · 동전 소리
{const _mv=moveBuilt;moveBuilt=function(o){FARM.moving=o.fm&&o.fm.c?{k:o.k,fm:o.fm}:null;_mv(o);};
 const _ab2=addBuilt;addBuilt=function(k,i0,j0,rot,anim){const o=_ab2(k,i0,j0,rot,anim);if(o&&FARM.moving&&FARM.moving.k===k&&!LOADING){o.fm=FARM.moving.fm;FARM.moving=null;farmDraw(o);}return o;};
 const _s=sfx;sfx=function(k){if(k==='coin'){try{if(SND&&audio()){const t=AC.currentTime;tone(988,t,.08,'triangle',.07);tone(1319,t+.08,.16,'triangle',.07);}}catch(e){}return;}_s(k);};}
