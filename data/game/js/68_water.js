// ════════════════════════════════════════════════════════════════
// 68. 물 만들기 · 호수 놀이 시설 (1.0.9)
//   하천 그리기(좁게 2칸 · 넓게 4칸) · 호수 칠하기(끌어서 네모 → 안쪽 둥근 호수) · 메우기(내가 만든 물만)
//   물은 한 가지 깊이 : 사람은 못 지나감 · 배는 어디든 뜸 (낙동강·호민지 포함)
//   그리는 법 : 땅 그림(10_world 의 tg)에 물색을 칠하고 그 자리 땅을 살짝 파냄 → isWater·다리·미니맵이 그대로 따라옴
//   놀이 시설 : 물가에 붙여 지음 (선착장·오리배·카누·레저센터·낚시터·수변 데크·음악 분수) · 물놀이장은 어디든 (여름만 엶)
// ════════════════════════════════════════════════════════════════
CATS.splice(CATS.findIndex(c=>c[0]==='fun')+1,0,['water','💧 물']);
Object.assign(SK_I,{
  water:'<path class="a" d="M16 3c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z"/><path class="w" d="M11 20c1 3 3 4 5 4"/><path class="k" d="M16 3c5 7 9 11 9 16a9 9 0 0 1-18 0c0-5 4-9 9-16z"/>',
  boat:'<path class="a" d="M3 19h26l-4 7H7z"/><path class="b" d="M15 4v13H7z"/><path class="w" d="M17 7v10h7z"/><path class="k" d="M3 19h26l-4 7H7zM16 3v16"/>',
  lake:'<ellipse class="a" cx="16" cy="18" rx="13" ry="8"/><path class="w" d="M9 17c2-1 4-1 6 0M17 20c2-1 4-1 6 0"/><ellipse class="k" cx="16" cy="18" rx="13" ry="8"/>',
  river:'<path class="a" d="M6 3c8 5-4 10 4 15s-2 8 2 11h8c-4-3 6-6-2-11s4-10-4-15z"/><path class="k" d="M6 3c8 5-4 10 4 15s-2 8 2 11M14 3c8 5-4 10 4 15s-2 8 2 11"/>'});
SK_CAT.water='water';SKC.water='#4f8fc4';
Object.assign(SK_TOOL,{waterS:'river',waterW:'river',waterL:'lake',waterX:'eraser'});
Object.assign(B,{
  waterS:{cat:'water',tool:'water',wt:'S',n:'하천 (좁게)',ic:'💧',info:'끌어서 물길 그리기 · 2칸 폭'},
  waterW:{cat:'water',tool:'water',wt:'W',n:'하천 (넓게)',ic:'💧',info:'끌어서 물길 그리기 · 4칸 폭'},
  waterL:{cat:'water',tool:'water',wt:'L',n:'호수',ic:'💧',info:'끌어서 네모를 그리면 그 안에 둥근 호수'},
  waterX:{cat:'water',tool:'water',wt:'X',n:'메우기',ic:'🧽',info:'내가 만든 물만 땅으로 메워요'},
  wdock:{cat:'fun',also:'water',shore:1,n:'선착장',ic:'⛵',w:2,d:1,job:2,svc:8,info:'물가에 붙여 지어요 · 나무 선착장에 배가 묶여 있어요'},
  wduck:{cat:'fun',also:'water',shore:1,n:'오리배 대여소',ic:'🦆',w:2,d:2,job:3,svc:10,info:'물가에 붙여 지어요 · 낮에 오리배가 호수를 돌아요'},
  wcanoe:{cat:'fun',also:'water',shore:1,n:'카누·카약장',ic:'🛶',w:2,d:1,job:2,svc:8,info:'물가에 붙여 지어요 · 낮에 카누가 오가요'},
  wleisure:{cat:'fun',also:'water',shore:1,n:'수상 레저센터',ic:'🚤',w:3,d:2,job:5,svc:12,lv:1,info:'물가에 붙여 지어요 · 보트가 바나나보트를 끌어요'},
  wfish:{cat:'fun',also:'water',shore:1,noPlate:1,n:'낚시터',ic:'🎣',w:2,d:1,job:1,svc:6,info:'물가에 붙여 지어요 · 좌대에서 주민이 낚시해요'},
  wdeck:{cat:'fun',also:'water',shore:1,noPlate:1,n:'수변 데크',ic:'🪵',w:3,d:1,svc:8,info:'물가에 붙여 지어요 · 물 위로 나무길이 나요'},
  wfount:{cat:'fun',also:'water',shore:1,noPlate:1,n:'음악 분수',ic:'⛲',w:2,d:2,job:1,svc:12,lv:1,info:'물가에 붙여 지어요 · 밤에는 불빛이 바뀌어요'},
  wsplash:{cat:'fun',also:'water',n:'물놀이장',ic:'🏊',w:3,d:3,job:3,svc:12,info:'여름(6~8월)에만 열어요'}});
skBar();

// ── 1. 물 칸 ──
const UW=new Set();   // 내가 만든 물 칸 "i,j"
const WBACK=new Map();   // 칸마다 원래 땅 그림 (메울 때 되돌림)
const cellPx=i=>((i*CS)/(2*HX)+.5)*W*k2,cellPz=j=>((j*CS)/(2*HZ)+.5)*W*k2;
const wIs=(i,j)=>UW.has(key(i,j))||isWater(cx(i),cz(j));
function wRect(i,j){const x0=Math.floor(cellPx(i))-1,y0=Math.floor(cellPz(j))-1,x1=Math.ceil(cellPx(i+1))+1,y1=Math.ceil(cellPz(j+1))+1;return[x0,y0,x1-x0,y1-y0];}
function wBackup(k){if(WBACK.has(k))return;const[i,j]=k.split(',').map(Number),[x,y,w,h]=wRect(i,j);WBACK.set(k,{x,y,d:tg.getImageData(x,y,w,h)});}
// 한 칸 칠하기 : 이웃 두 쪽이 모두 물이 아니면 그 모서리를 둥글게
function wPaint(i,j){const x0=cellPx(i),y0=cellPz(j),x1=cellPx(i+1),y1=cellPz(j+1),r=(x1-x0)*.55,e=.6;
  const n=wIs(i,j-1),s=wIs(i,j+1),w=wIs(i-1,j),E=wIs(i+1,j),rtl=!n&&!w?r:0,rtr=!n&&!E?r:0,rbr=!s&&!E?r:0,rbl=!s&&!w?r:0;
  const X0=Math.floor(x0-(w?e:0)),Y0=Math.floor(y0-(n?e:0)),X1=Math.ceil(x1+(E?e:0)),Y1=Math.ceil(y1+(s?e:0));   // 정수 픽셀에 맞춤 (겹친 칸 사이 색이 살짝 달라지던 것)
  tg.fillStyle='#4f8fc4';tg.beginPath();tg.moveTo(X0+rtl,Y0);tg.lineTo(X1-rtr,Y0);if(rtr)tg.arcTo(X1,Y0,X1,Y0+rtr,rtr);else tg.lineTo(X1,Y0);
  tg.lineTo(X1,Y1-rbr);if(rbr)tg.arcTo(X1,Y1,X1-rbr,Y1,rbr);else tg.lineTo(X1,Y1);tg.lineTo(X0+rbl,Y1);if(rbl)tg.arcTo(X0,Y1,X0,Y1-rbl,rbl);else tg.lineTo(X0,Y1);
  tg.lineTo(X0,Y0+rtl);if(rtl)tg.arcTo(X0,Y0,X0+rtl,Y0,rtl);else tg.lineTo(X0,Y0);tg.closePath();tg.fill();}
// 3.0 : 바뀐 물 둘레(12칸)에 길도 철길도 없으면 길은 달라질 것이 없음 → 온 도시의 길을 다시 만들지 않음
function wRoadNear(A){let i0=1e9,i1=-1e9,j0=1e9,j1=-1e9;for(const k of A){const c=k.indexOf(','),i=+k.slice(0,c),j=+k.slice(c+1);if(i<i0)i0=i;if(i>i1)i1=i;if(j<j0)j0=j;if(j>j1)j1=j;}i0-=12;i1+=12;j0-=12;j1+=12;
  const has=M=>{for(const k of M.keys()){const c=k.indexOf(','),i=+k.slice(0,c);if(i<i0||i>i1)continue;const j=+k.slice(c+1);if(j>=j0&&j<=j1)return true;}return false;};return has(roads)||typeof RAIL290!=='undefined'&&has(RAIL290.cells);}
// 칸 묶음을 바꾼 뒤 : 다시 칠하기 → 물 판정 자료 맞추기 → 땅 파기 → 다리·길 다시
function wApply(changed){if(!changed.length)return;tg.imageSmoothingEnabled=false;const A=new Set();
  for(const k of changed){A.add(k);const[i,j]=k.split(',').map(Number);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=key(i+a,j+b);if(UW.has(q))A.add(q);}}
  let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;
  for(const k of A){const B0=WBACK.get(k);if(B0){tg.putImageData(B0.d,B0.x,B0.y);bx0=Math.min(bx0,B0.x);by0=Math.min(by0,B0.y);bx1=Math.max(bx1,B0.x+B0.d.width);by1=Math.max(by1,B0.y+B0.d.height);}}
  for(const k of A)if(UW.has(k)){const[i,j]=k.split(',').map(Number);wPaint(i,j);}
  bx0=Math.max(0,bx0);by0=Math.max(0,by0);bx1=Math.min(TEX,bx1);by1=Math.min(TEX,by1);if(bx1<=bx0||by1<=by0)return;
  const ID=tg.getImageData(bx0,by0,bx1-bx0,by1-by0),d=ID.data,ww=bx1-bx0;for(let q=0;q<d.length;q+=4)if(Math.abs(d[q]-79)<=8&&Math.abs(d[q+1]-143)<=8&&Math.abs(d[q+2]-196)<=8){d[q]=79;d[q+1]=143;d[q+2]=196;}tg.putImageData(ID,bx0,by0);   // 물색은 딱 그 색으로 (물 판정이 정확한 색을 봄)
  for(let y=by0,p=0;y<by1;y++)for(let x=bx0,o=y*TEX+bx0;x<bx1;x++,o++,p+=4)WM[o]=d[p]===79&&d[p+1]===143&&d[p+2]===196?1:0;
  landRepaint(bx0,by0,bx1,by1);
  // 땅 파기 : 바뀐 곳 둘레 꼭짓점만 다시 (10_world 와 같은 규칙)
  const m=4*k2,u0=(bx0-m)/k2,u1=(bx1+m)/k2,v0=(by0-m)/k2,v1=(by1+m)/k2,i0=Math.max(0,Math.floor(u0/(W-1)*SEG)),i1=Math.min(SEG,Math.ceil(u1/(W-1)*SEG)),j0=Math.max(0,Math.floor(v0/(W-1)*SEG)),j1=Math.min(SEG,Math.ceil(v1/(W-1)*SEG));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const kk=j*(SEG+1)+i,u=i/SEG*(W-1),v=j/SEG*(W-1);let h=GH0[kk];
    if(isWaterPix(u,v)){let n=0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3]])if(isWaterPix(u+a,v+b))n++;h-=n===4?1.2:.5;}GH[kk]=h;pos.setY(kk,h);}
  pos.needsUpdate=true;geo.computeVertexNormals();tex.needsUpdate=true;
  if(!LOADING){if(wRoadNear(A)){rebridgeAll();rebuildRoads();}if(typeof zoneDraw==='function')zoneDraw();refreshAll();}}
function waterSave(){return[...UW].join(';');}
function waterLoad(s){UW.clear();if(!s)return;const L=s.split(';').filter(Boolean);for(const k of L){wBackup(k);UW.add(k);}wApply(L);}
// 물을 만들 수 있는 칸 : 지도 안 · 건물 아님 · 곧은 길은 다리로 (굽은 길·터널은 안 됨) · 도청 마당 아님
function wCan(i,j){const x=cx(i),z=cz(j);if(Math.abs(x)>HX-6||Math.abs(z)>HZ-6||nearDocheong(x,z))return false;const k=key(i,j);if(occ.get(k)||/low|deep/.test(railAt(i,j)))return false;
  const r=roads.get(k);if(r&&(r.cv||r.tn))return false;return!isWater(x,z)||UW.has(k);}
function wAdd(L){const ch=[];for(const[i,j]of L){const k=key(i,j);if(UW.has(k)||!wCan(i,j)||isWater(cx(i),cz(j)))continue;wBackup(k);UW.add(k);ZONES.delete(k);ch.push(k);}
  // 물에 갇힌 한 칸짜리 땅은 같이 물로 (구멍 막기)
  for(const k of ch.slice()){const[i,j]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=key(i+a,j+b);if(UW.has(q)||!wCan(i+a,j+b)||roads.has(q))continue;
    if([[1,0],[-1,0],[0,1],[0,-1]].every(([c,d])=>wIs(i+a+c,j+b+d))){wBackup(q);UW.add(q);ch.push(q);}}}
  wApply(ch);return ch.length;}
function wDel(L){const ch=[];for(const[i,j]of L){const k=key(i,j);if(UW.delete(k))ch.push(k);}wApply(ch);return ch.length;}

// ── 2. 도구 : 하천(붓) · 호수(네모 → 둥글게) · 메우기(네모) ──
let wT=null,wDown=null,wPath=[],wLast=null;
function startWater(t){stopAll();wT=t;setMode('water',t==='X'?'🧽 메우기 · 내가 만든 물을 끌어서 메워요':t==='L'?'💧 호수 · 끌어서 네모를 그리면 안쪽이 둥근 호수가 돼요':`💧 하천 · 끌어서 물길을 그려요 (${t==='W'?'4':'2'}칸 폭) · 곧은 길 위는 다리가 돼요`);}
const wStamp=(set,x,z,R)=>{const[ci,cj]=cellOf(x,z),n=Math.ceil(R/CS)+1;for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++){const i=ci+a,j=cj+b;if(Math.hypot(cx(i)-x,cz(j)-z)<=R)set.add(key(i,j));}};
function wCells(){if(!wDown)return[];
  if(wT==='S'||wT==='W'){const R=wT==='W'?CS*2.05:CS*1.05,S=new Set();for(let n=0;n<wPath.length;n++){const p=wPath[n],q=wPath[Math.max(0,n-1)],L=Math.max(1,Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/(CS*.5)));
      for(let t=0;t<=L;t++)wStamp(S,q.x+(p.x-q.x)*t/L,q.z+(p.z-q.z)*t/L,R);}return[...S].map(k=>k.split(',').map(Number));}
  const a=cellOf(wDown.x,wDown.z),b=cellOf(wLast.x,wLast.z),i0=Math.min(a[0],b[0]),i1=Math.min(Math.max(a[0],b[0]),i0+40),j0=Math.min(a[1],b[1]),j1=Math.min(Math.max(a[1],b[1]),j0+40),L=[];
  if(wT==='X'){for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)L.push([i,j]);return L;}
  const ci=(i0+i1)/2,cj=(j0+j1)/2,rx=(i1-i0)/2+.5,rz=(j1-j0)/2+.5;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){if(((i-ci)/rx)**2+((j-cj)/rz)**2<=1.02)L.push([i,j]);}return L;}
function wShow(){const L=wCells();if(wT==='X'){paintCells(L.filter(([i,j])=>UW.has(key(i,j))),false);paintMat.color.set('#e0393e');}
  else{paintCells(L.filter(([i,j])=>wCan(i,j)),false);paintMat.color.set('#3a8ee8');}mName.textContent=`${wT==='X'?'메우기':wT==='L'?'호수':'하천'} ${L.length}칸`;}
canvas.addEventListener('pointerdown',e=>{if(mode!=='water'||e.button!==0)return;const p=groundHit(e.clientX,e.clientY);if(!p)return;wDown=wLast={x:p.x,z:p.z};wPath=[wDown];controls.enabled=false;wShow();e.stopImmediatePropagation();},{capture:true});
canvas.addEventListener('pointermove',e=>{if(mode!=='water')return;const p=groundHit(e.clientX,e.clientY);if(!p)return;
  if(wDown){wLast={x:p.x,z:p.z};const q=wPath[wPath.length-1];if(Math.hypot(p.x-q.x,p.z-q.z)>CS*.4)wPath.push(wLast);wShow();e.stopImmediatePropagation();}
  else if(e.pointerType==='mouse'){paintCells([cellOf(p.x,p.z)],false);paintMat.color.set(wT==='X'?'#e0393e':'#3a8ee8');}},{capture:true});
canvas.addEventListener('pointerup',e=>{if(mode!=='water'||!wDown)return;const L=wCells();wDown=null;wPath=[];controls.enabled=true;paint.visible=false;
  const n=wT==='X'?wDel(L):wAdd(L);sfx('road',wT==='X'?'':'water');
  toast(wT==='X'?(n?`물 ${n}칸을 메웠어요`:'메울 물이 없어요 · 내가 만든 물만 메울 수 있어요'):n?`${wT==='L'?'호수':'물길'} ${n}칸이 생겼어요 · 물가에 놀이 시설을 지어 보세요`:'물을 만들 수 없는 곳이에요 (건물·굽은 길·'+HN+' 마당)');
  if(n&&!DEMO)save();e.stopImmediatePropagation();},{capture:true});
{const _st=stopAll;stopAll=function(){_st();wDown=null;wPath=[];if(mode!=='zone')controls.enabled=true;};}

// ── 3. 놀이 시설 모양 (땅 위 건물만 · 물 위 부분은 지을 때 물 쪽을 보고 붙임) ──
const wood='#a8794a',wood2='#7a5434',wRail='#e9dcc0';
MAKE.wdock=function(){const g=new THREE.Group();box(g,3.4,.12,1.6,'#c9b79a',0,.06,0);box(g,1.3,1.05,1.1,'#f2efe6',-.8,.6,0);roof(g,1.6,1.4,.45,-.8,1.12,0,'#3c6e9e');box(g,.5,.6,.04,'#6b8fb0',-.8,.55,.56);
  box(g,1.1,.1,.35,wood,.9,.35,.35);for(const x of[.5,1.3])box(g,.08,.3,.08,wood2,x,.15,.35);cyl(g,.05,.05,1.4,'#ececec',1.4,.75,-.5,6);box(g,.5,.3,.02,'#e65a5a',1.65,1.25,-.5);return g;};
MAKE.wduck=function(){const g=new THREE.Group();box(g,3.6,.12,3.6,'#c9b79a',0,.06,0);box(g,1.6,1,1.2,'#fff6dd',-.7,.56,-.4);roof(g,1.9,1.5,.5,-.7,1.06,-.4,'#f2c400');
  box(g,.9,.35,.04,'#3a8ee8',-.7,.75,.22);box(g,1.1,.07,.3,'#e6c25a',-.7,.53,.33);for(const[x,z]of[[.9,.6],[1.2,-.6]]){sph(g,.32,'#f2d43a',x,.32,z,1.2,.7,1);sph(g,.16,'#f2d43a',x,.62,z+.25);box(g,.1,.05,.12,'#e8853a',x,.6,z+.42);}treeAt(g,-1.35,1.25,.55);return g;};
MAKE.wcanoe=function(){const g=new THREE.Group();box(g,3.4,.12,1.6,'#c9b79a',0,.06,0);box(g,1.6,.9,1,'#e8e0d0',-.7,.51,-.15);roof(g,1.9,1.2,.35,-.7,.96,-.15,'#5a7a4a');box(g,.42,.66,.04,'#7a5c40',-1.1,.42,.36);box(g,.62,.34,.04,'#8fb9cf',-.38,.58,.36);
  for(const y of[.35,.6,.85])box(g,.05,.05,1.1,wood2,.8,y,0);for(const[y,c]of[[.42,'#e65a5a'],[.67,'#f2c400'],[.92,'#3a8ee8']])box(g,1.3,.1,.22,c,1.05,y,0);for(const x of[.45,1.6])box(g,.06,1,.06,wood2,x,.5,0);return g;};
MAKE.wleisure=function(){const g=new THREE.Group();box(g,5.6,.12,3.6,'#c9b79a',0,.06,0);box(g,3.2,1.5,2,'#ffffff',-.9,.81,-.5);box(g,3.3,.12,2.1,'#2a6fb0',-.9,1.6,-.5);
  for(let n=0;n<4;n++)box(g,.55,.6,.04,'#7fb6e0',-2.1+n*.8,1,.52);for(const x of[-1.45,-.35])box(g,.07,.3,.07,'#8a96a0',x,1.76,.46);signBoard(g,'수상 레저',1.5,.36,'#e65a5a','#ffffff',-.9,2.03,.53,1);cyl(g,.06,.06,1.6,'#dddddd',1.6,.86,.8,6);sph(g,.55,'#f2c400',1.6,1.6,.8,1,.25,1);
  for(const[x,z]of[[1.3,-.8],[2.1,-.8]]){box(g,.35,.6,.35,'#f2f2f2',x,.36,z);}return g;};
MAKE.wfish=function(){const g=new THREE.Group();box(g,3.4,.12,1.6,'#c9b79a',0,.06,0);box(g,1,.8,.8,'#e8dcc0',-1,.46,-.2);roof(g,1.2,1,.35,-1,.86,-.2,'#6b4a2a');box(g,.36,.6,.04,'#7a5c40',-1.18,.4,.21);box(g,.32,.28,.04,'#8fb9cf',-.75,.56,.21);
  for(const x of[.2,.9])box(g,.4,.35,.4,'#3a6fa0',x,.24,.3);cyl(g,.25,.25,.5,'#f2f2f2',1.4,.3,-.4,8);return g;};
MAKE.wdeck=function(){const g=new THREE.Group();box(g,5.6,.1,1.6,'#9ab86a',0,.05,0);for(const x of[-2,0,2]){box(g,.9,.09,.32,wood,x,.35,-.2);box(g,.9,.16,.05,wood2,x,.6,-.35);for(const q of[-.36,.36]){box(g,.06,.26,.28,'#5b6a62',x+q,.21,-.2);box(g,.05,.36,.05,'#5b6a62',x+q,.5,-.36);}}
  for(const x of[-1,1]){cyl(g,.04,.05,1.5,'#3d3d3d',x,.75,.4,6);sph(g,.15,'#fff3c4',x,1.55,.4).material=growGlowMaterial(0xffdf9d,'park');}treeAt(g,-2.4,.4,.5);treeAt(g,2.4,.4,.5);const rescue=new THREE.Mesh(new THREE.TorusGeometry(.28,.075,6,16),M('#ec6654'));rescue.position.set(2.4,.92,-.38);g.add(rescue);cyl(g,.035,.05,1.1,'#546b74',2.4,.55,-.4,6);return g;};
MAKE.wfount=function(){const g=new THREE.Group();box(g,3.6,.1,3.6,'#d9d0bc',0,.05,0);for(const[x,z,r]of[[-1,-1,0],[1,-1,0],[-1.3,.6,1],[1.3,.6,3]]){const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=r*.4;g.add(b);box(b,1,.09,.32,wood,0,.36,0);for(const q of[-.38,.38])box(b,.07,.24,.26,'#8b8578',q,.21,0);}
  cyl(g,.6,.7,.3,'#cfc8b8',0,.2,-.2,16);cyl(g,.5,.5,.05,'#6fb0e0',0,.36,-.2,16);for(const x of[-1.5,1.5])sph(g,.35,'#5aa64a',x,.35,1.4);return g;};
MAKE.wsplash=function(){const g=new THREE.Group();box(g,5.6,.12,5.6,'#e8e2d4',0,.06,0);box(g,3.6,.14,3.2,'#b9b2a2',-.4,.1,.4);
  box(g,.8,1.8,.8,'#e65a5a',1.9,.9,-1.9);{const sl=box(g,.5,.08,2.45,'#3a8ee8',1.9,.98,-.52);sl.rotation.x=.72;for(const q of[-.27,.27])box(g,.06,.2,2.45,'#2b74c8',1.9+q,1.03,-.52).rotation.x=.72;for(const q of[-.2,.2])box(g,.06,.62,.06,'#8a96a0',1.9+q,.42,-.1);}box(g,1,.08,1,'#c94545',1.9,1.84,-1.9);for(const[a,b]of[[-.45,-.45],[.45,-.45],[-.45,.45],[.45,.45]])box(g,.05,.36,.05,'#ffffff',1.9+a,2.03,-1.9+b);for(const[a,b,w,d]of[[0,-.45,.95,.05],[-.45,0,.05,.95],[.45,0,.05,.95]])box(g,w,.05,d,'#ffffff',1.9+a,2.2,-1.9+b);box(g,.8,1.6,.8,'#f2c400',-2.1,.8,-2);cyl(g,.4,.25,.5,'#3a8ee8',-2.1,1.9,-2,10);
  box(g,1,.8,.6,'#fff3d6',2,.5,2.2);box(g,1.16,.09,.78,'#3a8ee8',2,.94,2.2);box(g,.62,.34,.04,'#8fb9cf',2,.62,2.51);for(const x of[-2.4,-1.4])cyl(g,.04,.04,1.6,'#888888',x,.8,2.3,6),sph(g,.45,'#e65a5a',x,1.65,2.3,1,.35,1);return g;};
// 물가 확인 : 둘레 칸에 물이 있어야 지음
{const _ck=check;check=function(k,i0,j0,rot,skip){const r=_ck(k,i0,j0,rot,skip);if(!r.bad&&B[k]&&B[k].shore&&!ringCells(k,i0,j0,rot).some(([i,j])=>isWater(cx(i),cz(j))))r.bad='물가에 붙여 지어요';return r;};}

// ── 4. 물 위 부분 (선착장·데크·좌대·분수) : 지을 때 물이 가장 많은 쪽으로 ──
function wSide(o){const[w,d]=dims(o.k,o.rot),S=[[0,-1],[1,0],[0,1],[-1,0]];let best=null,bn=0;
  for(const[a,b]of S){let n=0;const L=a?Array.from({length:d},(_,e)=>[a>0?o.i0+w:o.i0-1,o.j0+e]):Array.from({length:w},(_,e)=>[o.i0+e,b>0?o.j0+d:o.j0-1]);
    for(const[i,j]of L)if(isWater(cx(i),cz(j)))n++;if(n>bn){bn=n;best=[a,b];}}return best;}
function wReach(x,z,a,b,max){let n=0;for(;n<max;n++){const px=x+a*CS*(n+.6),pz=z+b*CS*(n+.6);if(!isWater(px,pz))break;}return n;}
function wPier(g,o,side){if(typeof LAKE520!=='undefined'&&LAKE520){const r=LAKE520.pier(g,o,side);if(r)return r;}const k=o.k,[w,d]=dims(k,o.rot),[a,b]=side,ex=a*w*CS/2,ez=b*d*CS/2,gy=g.position.y,top=.32;
  const gx=g.position.x,gz=g.position.z,run=(len,wd,off=0)=>{const L=len*CS,m=new THREE.Group();box(m,a?L:wd,.1,a?wd:L,wood,0,0,0);const n=Math.max(2,Math.round(L/1.2));
    for(let q=0;q<=n;q++){const t=-L/2+L*q/n;for(const s of[-1,1]){const px=a?t:s*wd/2*.9,pz=a?s*wd/2*.9:t;cyl(m,.05,.05,1.6,wood2,px,-.75,pz,5);}}
    for(const s of[-1,1]){const r=box(m,a?L:.04,.04,a?.04:L,wRail,a?0:s*wd/2,.38,a?s*wd/2:0);r.castShadow=false;}
    m.position.set(ex+a*L/2+(a?0:off),top,ez+b*L/2+(b?0:off));g.add(m);return L;};
  if(k==='wdeck'){const L=(a?d:w)*CS,m=new THREE.Group(),width=1.5;
    box(m,a?width:L,.12,a?L:width,wood,0,0,0);
    const n=Math.max(2,Math.ceil(L/1.25)),edge=.67;
    for(let q=0;q<=n;q++){const t=-L/2+.06+(L-.12)*q/n;for(const sd of [-1,1])cyl(m,.06,.06,1.6,wood2,a?sd*.58:t,-.75,a?t:sd*.58,6);
      const px=a?a*edge:t,pz=a?t:b*edge;
      cyl(m,.045,.05,.72,wRail,px,.40,pz,6);
      if(q%3===0||q===n){cyl(m,.055,.065,1.32,'#586968',px,.75,pz,6);sph(m,.14,'#ffdf9d',px,1.48,pz).material=growGlowMaterial(0xffdf9d,'park');}
    }
    for(const y of [.34,.75]){box(m,a?.07:L,.065,a?L:.07,wRail,a?a*edge:0,y,b?b*edge:0);
      for(const sd of [-1,1])box(m,a?width:.07,.065,a?.07:width,wRail,a?0:sd*(L/2-.04),y,a?sd*(L/2-.04):0);}
    // Land-facing rail is divided into three segments around two ramp entrances.
    const gaps=[-L*.30,L*.30],half=.58,intervals=[[-L/2,gaps[0]-half],[gaps[0]+half,gaps[1]-half],[gaps[1]+half,L/2]];
    for(const [lo,hi] of intervals){if(hi<=lo)continue;const t=(lo+hi)/2,span=hi-lo;
      for(const y of [.34,.75])box(m,a?.07:span,.065,a?span:.07,wRail,a?-a*edge:t,y,a?t:-b*edge);
      for(const t of [lo,hi])cyl(m,.045,.05,.72,wRail,a?-a*edge:t,.40,a?t:-b*edge,6);}
    // two wide land-side openings; no rail across the access ramps
    m.position.set(ex+a*CS*.65,top,ez+b*CS*.65);g.add(m);
    for(const sd of[-1,1])box(g,a?CS*.68:1.05,.12,a?1.05:CS*.68,wood,ex+a*CS*.20+(a?0:sd*L*.30),top,ez+b*CS*.20+(b?0:sd*L*.30));
    return{end:[gx+ex+a*CS*.65,gz+ez+b*CS*.65]};}
  if(k==='wfish'){const n=Math.max(1,Math.min(2,wReach(gx+ex,gz+ez,a,b,2)));const L=run(n,.7);const px=ex+a*L,pz=ez+b*L,pl=new THREE.Group();box(pl,2,.12,2,wood,0,0,0);
    for(const[sx,sz]of[[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]]){cyl(pl,.06,.06,1.6,wood2,sx,-.75,sz,5);cyl(pl,.04,.04,1.2,wood2,sx,.6,sz,5);}box(pl,2.2,.08,2.2,'#2f6a3f',0,1.22,0);
    // 3.1.5 : 낚시꾼은 79_lake315 가 움직이게 그림 (물 쪽을 보고 나란히)
    pl.position.set(px+a*1,top,pz+b*1);g.add(pl);const s=[-.62,0,.62].map(q=>[gx+px+a*1.45+(b?q:0),gz+pz+b*1.45+(a?q:0)]);return{end:[gx+px+a*2.2,gz+pz+b*2.2],fish:{seats:s,y:gy+top+.06,a,b}};}
  if(k==='wfount'){const n=Math.max(1,wReach(gx+ex,gz+ez,a,b,4));const r=Math.min(n,3);const c=[gx+ex+a*CS*Math.max(1.1,r-.5),gz+ez+b*CS*Math.max(1.1,r-.5)];return{end:c,fount:c};}
  const n=Math.max(1,Math.min(k==='wleisure'?3:2,wReach(gx+ex,gz+ez,a,b,3)));const L=run(n,k==='wleisure'?1:.8);return{end:[gx+ex+a*L,gz+ez+b*L],side:[a,b]};}
{const _mb=makeBuilt;makeBuilt=function(k,i0,j0,rot){const R=_mb(k,i0,j0,rot);if(B[k]&&B[k].shore){const o={k,i0,j0,rot},side=wSide(o);if(side){try{R.g.userData.wp=wPier(R.g,o,side);R.g.userData.wp.side=side;}catch(e){console.warn(e);}}}return R;};}

// ── 5. 움직이는 것 : 배(오리배·카누·보트·바나나보트) · 분수 물줄기 · 물놀이장 물 (따로 그려서 천천히) ──
const BOATS=new THREE.Group();scene.add(BOATS);const WFX=new Map();
function boatMesh(t){const g=new THREE.Group();
  if(t==='duck'){sph(g,.32,'#f2d43a',0,.2,0,1.1,.6,1.5);sph(g,.17,'#f2d43a',0,.55,.42);box(g,.1,.05,.14,'#e8853a',0,.53,.6);box(g,.5,.3,.3,'#ffffff',0,.42,-.1);}
  else if(t==='canoe'){box(g,.28,.14,1.3,['#e65a5a','#f2c400','#3a8ee8'][Math.floor(Math.random()*3)],0,.07,0);sph(g,.1,'#f0c9a8',0,.38,0);cyl(g,.11,.13,.26,'#3a6fa0',0,.22,0,6);const p=box(g,.9,.03,.06,'#333333',0,.3,0);p.rotation.z=.4;}
  else if(t==='row'){box(g,.55,.16,1.1,'#f2efe6',0,.08,0);box(g,.6,.05,1.15,'#3c6e9e',0,.17,0);box(g,.45,.04,.15,wood,0,.2,0);}
  else if(t==='jet'){box(g,.6,.22,1.5,'#ffffff',0,.11,0);box(g,.62,.06,1.52,'#e65a5a',0,.2,0);box(g,.4,.28,.3,'#2a2a2a',0,.36,-.15);sph(g,.1,'#f0c9a8',0,.6,-.15);}
  else if(t==='banana'){cyl(g,.16,.16,1.3,'#f2d43a',0,.12,0,8).rotation.x=Math.PI/2;for(const z of[-.35,.05,.45])sph(g,.09,'#f0c9a8',0,.42,z),cyl(g,.09,.1,.2,'#e65a5a',0,.27,z,6);}
  return g;}
const BOATK={wdock:[['row',1]],wduck:[['duck',4]],wcanoe:[['canoe',3]],wleisure:[['jet',1]]};
// 배가 다닐 물 : 선착장 끝에서 이어진 물 칸 (가로세로 12칸 안 · 260칸까지)
function wArea(x,z){let s0=cellOf(x,z);if(!isWater(cx(s0[0]),cz(s0[1]))){let bd=1e9,b0=s0;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const i=s0[0]+a,j=s0[1]+b,d=Math.abs(a)+Math.abs(b);if(d<bd&&isWater(cx(i),cz(j))){bd=d;b0=[i,j];}}s0=b0;}
  const S=[],seen=new Set([key(...s0)]),q=[s0];while(q.length&&S.length<260){const[i,j]=q.shift();if(!isWater(cx(i),cz(j)))continue;S.push([i,j]);
    for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(seen.has(k))continue;seen.add(k);if(Math.abs(i+a-s0[0])<=12&&Math.abs(j+b-s0[1])<=12)q.push([i+a,j+b]);}}return S;}
const wLine=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/(CS*.4));for(let t=1;t<=n;t++){if(!isWater(a.x+(b.x-a.x)*t/n,a.z+(b.z-a.z)*t/n))return false;}return true;};
function wFxMake(o){const wp=o.g.userData.wp;const F={o,boats:[],jets:null,pool:null};
  if(wp&&BOATK[o.k]){const area=wArea(wp.end[0],wp.end[1]);const home={x:wp.end[0],z:wp.end[1]};
    for(const[t,n]of BOATK[o.k])for(let q=0;q<n;q++){const m=boatMesh(t);BOATS.add(m);const b={m,t,x:home.x+(q-n/2)*.9,z:home.z,h:0,tg:null,area,home:{x:home.x+(q-n/2)*.9,z:home.z},tail:null};
      if(t==='jet'){b.tail=boatMesh('banana');BOATS.add(b.tail);}F.boats.push(b);}}
  if(wp&&o.k==='wdock'){for(let q=0;q<2;q++){const m=boatMesh('row');BOATS.add(m);const[a,b]=wp.side||[0,1];const x=wp.end[0]-a*(1+q*1.3)+(b?.9:0),z=wp.end[1]-b*(1+q*1.3)+(a?.9:0);m.position.set(x,groundAt(x,z)+.05,z);m.rotation.y=Math.atan2(a,b);F.boats.push({m,fixed:1});}}
  if(wp&&wp.fount){const g=new THREE.Group(),[x,z]=wp.fount;cyl(g,1.1,1.2,.25,'#cfc8b8',0,.1,0,20);cyl(g,.98,.98,.06,'#6fb0e0',0,.24,0,20);
    const JM=new THREE.MeshStandardMaterial({color:'#e8f6ff',transparent:true,opacity:.7,emissive:'#000000',roughness:.2});const jets=[];
    for(let q=0;q<7;q++){const a=q/7*Math.PI*2,r=q?1:0,j=new THREE.Mesh(new THREE.CylinderGeometry(.05,.14,1,6).translate(0,.5,0),JM);j.position.set(Math.cos(a)*r*.65,.25,Math.sin(a)*r*.65);g.add(j);jets.push(j);}
    g.position.set(x,groundAt(x,z)+.02,z);BOATS.add(g);F.jets={g,jets,JM};}
  if(o.k==='wsplash'){const p=new THREE.Mesh(new THREE.BoxGeometry(3.4,.06,3),new THREE.MeshStandardMaterial({color:'#5fb8e8',roughness:.2}));const c=o.g.position,r=-o.rot*Math.PI/2,lx=-.4,lz=.4,my=o.m?o.m.position.y:0;
    p.position.set(c.x+lx*Math.cos(r)+lz*Math.sin(r),c.y+my+.2,c.z-lx*Math.sin(r)+lz*Math.cos(r));p.rotation.y=r;BOATS.add(p);F.pool=p;}   // 물놀이장 물 : 여름엔 파랗게 · 다른 철엔 빈 풀
  return F;}
function wFxDrop(F){for(const b of F.boats){BOATS.remove(b.m);if(b.tail)BOATS.remove(b.tail);}if(F.jets)BOATS.remove(F.jets.g);if(F.pool)BOATS.remove(F.pool);}
let wSync=0;
function wFxTick(dt,now){dt=Math.max(0,Math.min(.1,dt));wSync-=dt;if(wSync>1)wSync=1;if(wSync<=0){wSync=1;const live=new Set();for(const o of built){if(!B[o.k]||!(BOATK[o.k]||o.k==='wdock'||o.k==='wfount'||o.k==='wsplash'))continue;live.add(o.uid);if(!WFX.has(o.uid))WFX.set(o.uid,wFxMake(o));}
    for(const[u,F]of WFX)if(!live.has(u)){wFxDrop(F);WFX.delete(u);}}
  if(!WFX.size)return;const h=(gameMin/60)%24,mo=GD(Math.floor(gameMin/1440)).m,open=h>=9&&h<18&&!(typeof WEATHER!=='undefined'&&WEATHER.rain)&&!(typeof WEATHER!=='undefined'&&WEATHER.snow),gs=Math.min(2,Math.max(0,speed)),night=h<6||h>=19;
  for(const F of WFX.values()){
    for(const b of F.boats){if(b.fixed)continue;const sp=(b.t==='jet'?1.6:b.t==='canoe'?.9:.6)*gs;let tx,tz;
      if(open){if(!b.tg||Math.hypot(b.tg.x-b.x,b.tg.z-b.z)<.8){for(let q=0;q<6;q++){const c=b.area[Math.floor(Math.random()*b.area.length)];if(!c)break;const t={x:cx(c[0])+(Math.random()-.5),z:cz(c[1])+(Math.random()-.5)};if(wLine(b,t)){b.tg=t;break;}}if(!b.tg)b.tg=b.home;}tx=b.tg.x;tz=b.tg.z;}
      else{tx=b.home.x;tz=b.home.z;b.tg=null;}
      const dx=tx-b.x,dz=tz-b.z,dd=Math.hypot(dx,dz);if(dd>.15){const ta=Math.atan2(dx,dz);let da=ta-b.h;da=Math.atan2(Math.sin(da),Math.cos(da));b.h+=da*Math.min(1,dt*gs*.8);
        const st=Math.min(dd,sp*dt*Math.max(0,Math.cos(da))),nx=b.x+Math.sin(b.h)*st,nz=b.z+Math.cos(b.h)*st;if(isWater(nx,nz)){b.x=nx;b.z=nz;}else b.tg=null;}
      b.m.position.set(b.x,groundAt(b.x,b.z)+.05,b.z);b.m.rotation.y=b.h;
      if(b.tail){const bx=b.x-Math.sin(b.h)*2.4,bz=b.z-Math.cos(b.h)*2.4;b.tail.visible=open;b.tail.position.set(bx,groundAt(bx,bz)+.05,bz);b.tail.rotation.y=b.h;}}
    if(F.jets){const on=open||(h>=19&&h<22);for(let q=0;q<F.jets.jets.length;q++){const j=F.jets.jets[q],s=on?(q?.9:1.8)*(.8+.2*Math.sin(now/3000+q*.9)):.01;j.scale.set(1,s,1);}   // 물줄기 : 6초쯤에 한 번 천천히 오르내림
      if(night&&on){const c=new THREE.Color().setHSL((now/20000)%1,.7,.5);F.jets.JM.emissive.copy(c);F.jets.JM.emissiveIntensity=.8;}else F.jets.JM.emissive.set('#000000');}
    if(F.pool){const su=mo>=6&&mo<=8;F.pool.material.color.set(su?'#5fb8e8':'#c9c4b6');F.pool.visible=su||!F.o.m||!F.o.m.userData.mini;}}}
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);try{wFxTick(dt,now);}catch(e){console.warn(e);}};}
