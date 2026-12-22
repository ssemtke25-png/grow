// ════════════════════════════════════════════════════════════════
// 64. 구역 칠하기 (0.9.9) — 심시티 방식
//   길 옆 땅을 주거(초록)·상업(파랑)·공업(노랑)으로 칠해 두면 → 주민이 찾아와 건물이 저절로 올라감
//   얼마나 빨리 생기나 = 수요 : 일자리가 많으면 집 · 사람이 많은데 가게가 적으면 가게 · 일할 사람이 남으면 공장
//   길에 닿은 칸에서만 생김 · 건물 앞면은 길 쪽 · 칠한 칸에 다 들어가는 건물만
// ════════════════════════════════════════════════════════════════
CATS.splice(CATS.findIndex(c=>c[0]==='road')+1,0,['zone','🟩 구역']);
bar.innerHTML='';for(const[c,lab]of CATS){const bt=document.createElement('button');const[ic,...tx]=lab.split(' ');bt.innerHTML=`<i>${ic}</i><span>${tx.join(' ')}</span>`;bt.title=lab;bt.dataset.c=c;bt.onclick=()=>openStrip(c);bar.appendChild(bt);}
Object.assign(B,{
  zoneR:{cat:'zone',tool:'zone',zone:'R',n:'주거 구역',ic:'🟩',info:'끌어서 칠하기 · 집·빌라·아파트가 저절로'},
  zoneC:{cat:'zone',tool:'zone',zone:'C',n:'상업 구역',ic:'🟦',info:'끌어서 칠하기 · 가게가 저절로'},
  zoneI:{cat:'zone',tool:'zone',zone:'I',n:'공업 구역',ic:'🟨',info:'끌어서 칠하기 · 공장·창고·회사가 저절로'},
  zoneX:{cat:'zone',tool:'zone',zone:'X',n:'구역 지우기',ic:'🧽',info:'끌어서 칠한 구역 지우기 (건물은 그대로)'}});
const ZONES=new Map(),ZCOL={R:[.25,.75,.37],C:[.23,.56,.91],I:[.95,.71,.2]},ZNAME={R:'주거',C:'상업',I:'공업',X:'지우기'};
// 어떤 건물이 생기나 (마을 등급 lv 이 되어야 생김) · 숫자 = 고를 확률
const ZGROW={R:[['house',40],['villa',30],['hanok',15],['aptL',25,1],['aptH',20,2],['officetel',8,2]],
  C:[['conv',25],['cafe',20],['rest',20],['pharm',12],['hair',12,1],['mall',15],['bank',8,1],['mart',5,2]],
  I:[['factoryS',40],['warehouse',30],['office',25],['factoryL',15,2],['hq',8,2]]};

// ── 그리기 : 빈 구역 칸만 옅게 ──
const zoneGeo=new THREE.BufferGeometry(),zoneFill=new THREE.Mesh(zoneGeo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
zoneFill.renderOrder=1;scene.add(zoneFill);
const railAt=(i,j)=>{const e=typeof RAIL290!=='undefined'&&RAIL290.cells.get(key(i,j));return e?e.k:'';};   // 2.9.0 : 철길 자리 (up 고가 아래 · low 낮은 곳 · deep 굴 위)
const zFree=(i,j)=>!roads.has(key(i,j))&&!occ.get(key(i,j))&&!/up|low/.test(railAt(i,j));
function zoneDraw(){const P=[],C=[],I=[];let n=0;for(const[k,t]of ZONES){const[i,j]=k.split(',').map(Number);if(!zFree(i,j))continue;const c=ZCOL[t],x0=i*CS+.08,x1=(i+1)*CS-.08,z0=j*CS+.08,z1=(j+1)*CS-.08;
    for(const[x,z]of[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){P.push(x,groundAt(x,z)+.08,z);C.push(...c);}I.push(n,n+2,n+1,n,n+3,n+2);n+=4;}
  zoneGeo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));zoneGeo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));zoneGeo.setIndex(I);zoneGeo.computeBoundingSphere();zoneFill.visible=n>0;}

// ── 칠하기 도구 ──
let zoneT=null,zA=null,zB=null;
function startZone(t){stopAll();zoneT=t;setMode('zone',t==='X'?'🧽 구역 지우기 · 땅을 끌어서 지우기':`${t==='R'?'🟩':t==='C'?'🟦':'🟨'} ${ZNAME[t]} 구역 · 길 옆 땅을 끌어서 칠하세요 (한 번 누르면 한 칸)`);}
const zRect=(a,b)=>{const L=[];const i0=Math.min(a[0],b[0]),i1=Math.min(Math.max(a[0],b[0]),i0+59),j0=Math.min(a[1],b[1]),j1=Math.min(Math.max(a[1],b[1]),j0+59);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)L.push([i,j]);return L;};
const zOk=(i,j)=>{const x=cx(i),z=cz(j);return Math.abs(x)<HX-4&&Math.abs(z)<HZ-4&&!isWater(x,z)&&!roads.has(key(i,j))&&!nearDocheong(x,z);};
canvas.addEventListener('pointerdown',e=>{if(mode!=='zone'||e.button!==0)return;const p=groundHit(e.clientX,e.clientY);if(!p)return;zA=zB=cellOf(p.x,p.z);controls.enabled=false;paintCells([zA],false);e.stopImmediatePropagation();},{capture:true});
canvas.addEventListener('pointermove',e=>{if(mode!=='zone')return;const p=groundHit(e.clientX,e.clientY);if(!p)return;const c=cellOf(p.x,p.z);
  if(zA){zB=c;const L=zRect(zA,zB);paintCells(zoneT==='X'?L:L.filter(([i,j])=>zOk(i,j)),zoneT==='X');paintMat.color.set(zoneT==='X'?'#e0393e':zoneT==='R'?'#2fbf4f':zoneT==='C'?'#3a8ee8':'#f2b632');mName.textContent=`${ZNAME[zoneT]} ${L.length}칸`;e.stopImmediatePropagation();}
  else if(e.pointerType==='mouse'){paintCells([c],false);paintMat.color.set(zoneT==='X'?'#e0393e':zoneT==='R'?'#2fbf4f':zoneT==='C'?'#3a8ee8':'#f2b632');}},{capture:true});
canvas.addEventListener('pointerup',e=>{if(mode!=='zone'||!zA)return;const L=zRect(zA,zB);zA=zB=null;controls.enabled=true;let n=0;
  for(const[i,j]of L){const k=key(i,j);if(zoneT==='X'){if(ZONES.delete(k))n++;}else if(zOk(i,j)&&!occ.get(k)){if(ZONES.get(k)!==zoneT){ZONES.set(k,zoneT);n++;}}}
  zoneDraw();sfx('road');toast(zoneT==='X'?`구역 ${n}칸을 지웠어요`:n?`${ZNAME[zoneT]} 구역 ${n}칸을 칠했어요 · 길에 닿은 곳부터 건물이 생겨요`:'칠할 수 있는 땅이 없어요 (길·물·건물 위)');
  e.stopImmediatePropagation();if(typeof tutCheck==='function')tutCheck();},{capture:true});
{const _st=stopAll;stopAll=function(){_st();zA=zB=null;if(mode!=='zone')controls.enabled=true;};}

// ── 수요 ──
function zDemand(){let pop=RES.length,jobs=0,shop=0;for(const o of built){if(!o.road)continue;const b=B[o.k];if(b.job){jobs+=b.job;if(b.cat==='shop')shop+=b.job;}}
  const cl=(v,a,b)=>Math.max(a,Math.min(b,v));return{R:cl(.35+(jobs*1.6+80-pop)/220,.12,1),C:cl((pop/9-shop)/30+.05,0,1),I:cl((pop*.45-jobs)/70+.05,0,1),pop,jobs,shop};}

// ── 건물이 저절로 ──
function zFits(k,i0,j0,rot,t){for(const[i,j]of cellsOf(k,i0,j0,rot)){if(ZONES.get(key(i,j))!==t||!zFree(i,j))return false;}return!check(k,i0,j0,rot).bad;}
function zPick(t){const L=ZGROW[t].filter(([k,w,lv])=>B[k]&&(lv||B[k].lv||0)<=TOWN_LV);let s=L.reduce((a,x)=>a+x[1],0),r=Math.random()*s;const out=[];
  const pool=L.slice();while(pool.length){let s2=pool.reduce((a,x)=>a+x[1],0),r2=Math.random()*s2,q=0;for(;q<pool.length;q++){r2-=pool[q][1];if(r2<=0)break;}out.push(pool.splice(Math.min(q,pool.length-1),1)[0][0]);}return out;}
function zoneGrow(t,instant){const cand=[];for(const[k,tt]of ZONES){if(tt!==t)continue;const[i,j]=k.split(',').map(Number);if(!zFree(i,j))continue;
    for(const[a,b,rot]of[[0,1,0],[0,-1,2],[-1,0,1],[1,0,3]]){const r=roads.get(key(i+a,j+b));if(r&&!r.tn&&!r.br)cand.push([i,j,rot]);}}
  if(!cand.length)return null;for(let n=cand.length-1;n>0;n--){const m=Math.floor(Math.random()*(n+1));[cand[n],cand[m]]=[cand[m],cand[n]];}
  const kinds=zPick(t);
  for(const k of kinds)for(const[i,j,rot]of cand.slice(0,60)){const[w,d]=dims(k,rot);let opts;
      if(rot===0)opts=[[i,j-d+1],[i-w+1,j-d+1],[i-1,j-d+1]];else if(rot===2)opts=[[i,j],[i-w+1,j],[i-1,j]];else if(rot===1)opts=[[i,j],[i,j-d+1],[i,j-1]];else opts=[[i-w+1,j],[i-w+1,j-d+1],[i-w+1,j-1]];
      for(const[i0,j0]of opts)if(zFits(k,i0,j0,rot,t)){const o=addBuilt(k,i0,j0,rot,!instant);if(o){o.zoned=t;zoneDraw();return o;}}}
  return null;}
let zClock=-1;
function zoneTick(){if(DEMO&&!ZONES.size)return;const slot=Math.floor(gameMin/15);if(slot===zClock)return;const first=zClock<0;zClock=slot;if(first||!ZONES.size||LOADING||speed===0)return;
  const D=zDemand();for(const t of['R','C','I'])if(Math.random()<D[t]*.9)zoneGrow(t,false);}
{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);zoneTick();};}
// 건물이 없어지면 그 자리 구역이 다시 보임
{const _rb=removeBuilt;removeBuilt=function(o){_rb(o);zoneDraw();};}
// 길을 깔면 그 칸 구역은 지움
{const _as=addStroke;addStroke=function(type,st,opts){const r=_as(type,st,opts);let ch=0;if(st&&st.cells)for(const c of st.cells.values())if(ZONES.delete(key(c.i,c.j)))ch=1;if(ch||ZONES.size)zoneDraw();return r;};}

// ── 정보 창 : 구역 메뉴를 열면 수요 보여 주기 ──
function zoneStatsHTML(){const D=zDemand(),bar=(v,c)=>`<div class="wbar"><i style="width:${Math.round(v*100)}%;background:${c}"></i></div>`;let cnt={R:0,C:0,I:0};for(const t of ZONES.values())cnt[t]++;
  return row('🟩 집 수요',['낮음','보통','높음'][zLv3(D.R)])+bar(D.R,'#3fbf5f')+row('🟦 가게 수요',['낮음','보통','높음'][zLv3(D.C)])+bar(D.C,'#3a8ee8')+row('🟨 일터 수요',['낮음','보통','높음'][zLv3(D.I)])+bar(D.I,'#f2b632')+
    row('칠한 구역',`주거 ${cnt.R} · 상업 ${cnt.C} · 공업 ${cnt.I}칸`)+`<div class="why">일자리가 많으면 집이, 사람이 많은데 가게가 적으면 가게가, 일할 사람이 남으면 일터가 빨리 생겨요 · 길에 닿은 칸에서만 지어져요</div>`;}
const zLv3=v=>v<.34?0:v<.67?1:2;
{const _os=openStrip;openStrip=function(c){_os(c);if(c==='zone'&&openCat==='zone'){iT.textContent='🟩 구역 · 수요';iB.innerHTML=zoneStatsHTML();iA.innerHTML='';info.style.display='block';sel={zoneInfo:1};}};}

// ── 저장 ──
function zoneSave(){return[...ZONES].map(([k,t])=>k+t).join(';');}
function zoneLoad(s){ZONES.clear();if(s)for(const x of s.split(';')){if(!x)continue;ZONES.set(x.slice(0,-1),x.slice(-1));}zoneDraw();}
