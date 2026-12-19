// ════════════════════════════════════════════════════════════════
// 65. 시작 고르기 · 처음 해보기 안내 (0.9.9)
//   처음 켤 때 : 「빈 땅 / 작은 마을 / 본보기 마을」 중 고르기
//   작은 마을 : 큰길 옆에 길 몇 개 + 주거·상업 구역 + 집 20채쯤 · 가게 · 초등학교 · 공원 · 버스정류장을 깔아 줌
//   처음 해보기 : 화면 왼쪽 위에 할 일 하나씩 (다 하면 사라짐 · 접기 · 그만 보기)
// ════════════════════════════════════════════════════════════════
const ST_KEY='grow_started';
{const st=document.createElement('style');st.textContent=`
#start{position:fixed;inset:0;background:rgba(26,43,76,.55);z-index:30;display:none;align-items:center;justify-content:center}
#start .in{background:#fff;padding:26px 30px;max-width:760px;width:92vw}
#start h2{margin:0 0 4px;color:#1a2b4c;font-size:24px}#start p{margin:0 0 16px;color:#5a6b85}
#start button{display:flex;gap:16px;align-items:center;width:100%;text-align:left;padding:14px 12px;border:0;border-top:1px solid #e1e5ea;background:#fff;cursor:pointer;font-size:16px;color:#1a2b4c}
#start button:hover{background:#f1f6ff}#start button i{font-style:normal;font-size:34px;width:46px;text-align:center}#start button b{display:block;font-size:18px}#start button small{color:#5a6b85;font-size:14px}
#tut{position:fixed;left:12px;top:64px;z-index:4;background:rgba(255,255,255,.96);border-left:5px solid #2fbf4f;padding:10px 14px 10px 12px;max-width:360px;box-shadow:0 2px 8px rgba(0,0,0,.12);display:none;font-size:15px;color:#1a2b4c}
#tut .hd{display:flex;align-items:center;gap:8px;font-size:13px;color:#5a6b85}#tut .hd span{flex:1}#tut .hd button{border:0;background:none;cursor:pointer;color:#5a6b85;font-size:13px;padding:2px 4px}
#tut .now{font-size:17px;font-weight:bold;margin:6px 0 2px;line-height:1.45}#tut .sub{font-size:13px;color:#5a6b85;line-height:1.5}
#tut ol{margin:8px 0 0;padding-left:20px;font-size:13px;color:#5a6b85}#tut ol li.ok{color:#2f9a4a;text-decoration:line-through}#tut ol li.cur{color:#1a2b4c;font-weight:bold}
#tut.mini .now,#tut.mini .sub,#tut.mini ol{display:none}
#bar button.hint{animation:hint 1s infinite}@keyframes hint{0%,100%{box-shadow:inset 0 0 0 0 #f2c400}50%{box-shadow:inset 0 0 0 4px #f2c400}}`;document.head.appendChild(st);}

// ── 시작 고르기 ──
const startEl=document.createElement('div');startEl.id='start';startEl.innerHTML=`<div class="in"><h2>어떻게 시작할까요?</h2><p>나중에 💾 저장 창에서 언제든 새로 시작할 수 있어요</p>
<button data-v="small"><i>🏘</i><div><b>작은 마을에서 (추천)</b><small>길 몇 개와 집 20채쯤, 가게·초등학교·공원이 있는 작은 마을에서 시작해요</small></div></button>
<button data-v="empty"><i>🌱</i><div><b>빈 땅에서</b><small>바깥과 이어진 큰길 하나만 있어요 · 처음부터 다 지어요</small></div></button>
<button data-v="demo"><i>🏙</i><div><b>본보기 마을에서</b><small>4천 명이 사는 완성된 도시를 내 마을로 가져와 이어서 꾸며요</small></div></button></div>`;document.body.appendChild(startEl);
startEl.querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;startEl.style.display='none';try{localStorage.setItem(ST_KEY,'1');}catch(e){}
  if(v==='small'){toast('작은 마을을 짓고 있어요…');setTimeout(()=>{const n=smallTown();toast(n?`작은 마을이 생겼어요! 집 ${n}채 · 이제 마음껏 꾸며 보세요`:'여기 땅이 좁아 작은 마을을 못 지었어요 · 빈 땅에서 시작해요');save();tutShow();},60);}
  else if(v==='demo'){fetch(`data/game/sample_${PLACE}.json?v=${GAME_V}`,{cache:'no-cache'}).then(r=>r.text()).then(t=>openTown(t)).catch(()=>toast('본보기 마을을 못 불러왔어요'));}
  else{tutShow();}});
const needStart=()=>{if(DEMO)return false;try{if(localStorage.getItem(ST_KEY))return false;const s=JSON.parse(localStorage.getItem('grow_v3')||'null');return!s||(s.b||[]).length===0;}catch(e){return false;}};

// ── 작은 마을 만들기 ──
function tryRoad(type,a,b){const st=strokeCells(a,b,B[type].road);if(checkStroke(st))return null;const r=addStroke(type,st,{noJoin:false});return r&&r.added?r.id:null;}
function placeNear(k,ids){const cells=[...roads].filter(([kk,r])=>ids.includes(r.id)&&!r.br&&!r.tn).map(([kk])=>kk.split(',').map(Number));
  for(let n=cells.length-1;n>0;n--){const m=Math.floor(Math.random()*(n+1));[cells[n],cells[m]]=[cells[m],cells[n]];}
  for(const[ri,rj]of cells)for(const[a,b,rot]of[[0,-1,0],[0,1,2],[1,0,1],[-1,0,3]]){const i=ri+a,j=rj+b;if(!zFree(i,j))continue;const[w,d]=dims(k,rot);
    const opts=rot===0?[[i,j-d+1],[i-w+1,j-d+1]]:rot===2?[[i,j],[i-w+1,j]]:rot===1?[[i,j],[i,j-d+1]]:[[i-w+1,j],[i-w+1,j-d+1]];
    for(const[i0,j0]of opts){if(cellsOf(k,i0,j0,rot).some(([x,y])=>!zFree(x,y)))continue;if(!check(k,i0,j0,rot).bad)return addBuilt(k,i0,j0,rot,false);}}return null;}
// 1.0.9 : opt 로 「강가 농촌 마을」도 같이 만듦 (near:'water' 물가 쪽 길부터 · kinds 놓을 시설 · homes 집 수 · shops 가게 수 · farm 농사 마을)
function smallTown(opt={}){const base=Object.values(RR).filter(R=>!R.gate&&R.path&&R.path.length>12).sort((a,b)=>b.path.length-a.path.length);const homes0=built.length;
  const H=hero?hero.position:new THREE.Vector3();
  for(const R of base.concat(Object.values(RR).filter(R=>R.gate))){const P=R.path,w=R.w;
    const order=P.map((p,n)=>[n,opt.near==='water'?waterDist(cx(p[0]),cz(p[1])):Math.hypot(cx(p[0])-H.x,cz(p[1])-H.z)]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    for(const n of order.slice(0,40)){if(n<12||n>P.length-13)continue;const[i,j]=P[n],h=R.dirs[n]==='h';
      for(const side of[-1,1]){const made=[];   // 큰길 한쪽에 「ㄷ」자 길 + 가운데 골목
        const off=side<0?-1:w,L=16,S=10,c=(u,v)=>h?[i+u,j+off+side*v]:[i+off+side*v,j+u];
        const a=tryRoad('street',c(-S,0),c(-S,L));if(!a)continue;made.push(a);
        const b2=tryRoad('street',c(S,0),c(S,L));if(!b2){removeRoad(a);continue;}made.push(b2);
        const t=tryRoad('street',c(-S,L+1),c(S,L+1));if(t)made.push(t);const m=tryRoad('alley',c(0,0),c(0,L));if(m)made.push(m);
        // 구역 : 안쪽은 주거 · 큰길 쪽 한 줄은 상업 · 바깥 양옆 주거
        for(let u=-S-6;u<=S+6;u++)for(let v=0;v<=L+4;v++){const[ci,cj]=c(u,v);if(!zOk(ci,cj)||occ.get(key(ci,cj)))continue;if(opt.farm)continue;ZONES.set(key(ci,cj),v<=1&&Math.abs(u)<S?'C':'R');}
        zoneDraw();const ids=opt.farm?made:made.concat([R.id]);
        for(const k of(opt.kinds||['elem','parkS','busstop','conv']))placeNear(k,ids);
        let n2=0;const NH=opt.homes||22;for(let q=0;q<NH*3&&n2<NH;q++)if(zoneGrow('R',true))n2++;for(let q=0;q<(opt.shops??5);q++)zoneGrow('C',true);
        const p=c(0,L/2);lookAtPos(cx(p[0]),groundAt(cx(p[0]),cz(p[1])),cz(p[1]));if(hero){hero.position.set(cx(p[0])+2,0,cz(p[1]));hero.position.y=groundAt(hero.position.x,hero.position.z);}
        return built.filter(o=>B[o.k].cat==='home').length;}}}
  return 0;}

// ── 처음 해보기 ──
const TUT=[
  {t:'🛣 「길」에서 도로를 하나 깔아 보세요',s:'큰길에서 시작해 끌면 돼요 · 오른쪽 클릭은 그만',c:'road',ok:()=>Object.values(RR).some(R=>!R.gate&&R.path&&R.path.length>3)},
  {t:'🟩 「구역」에서 길 옆을 주거 구역으로 칠해요',s:'끌어서 칠하면 집이 저절로 지어져요',c:'zone',ok:()=>[...ZONES.values()].includes('R')},
  {t:'🏠 집이 5채 생길 때까지 지켜봐요',s:'▶ 빠르기를 ×2·×4로 올리면 금방이에요',c:null,ok:()=>built.filter(o=>B[o.k].cat==='home').length>=5},
  {t:'🟦 상업 구역을 칠해 가게를 열어요',s:'사람이 많아지면 가게가 생겨요',c:'zone',ok:()=>built.some(o=>B[o.k].cat==='shop')},
  {t:'🟨 공업 구역으로 일자리를 만들어요',s:'공장은 집과 조금 떨어뜨리면 시끄럽지 않아요',c:'zone',ok:()=>built.some(o=>B[o.k].cat==='work')},
  {t:'🏫 「교육」에서 초등학교를 지어요',s:'아이들이 학교에 다녀요 · 앞길은 어린이 보호구역',c:'edu',ok:()=>built.some(o=>o.k==='elem')},
  {t:'🌳 「여가」에서 공원을 지어요',s:'공원 둘레 집들은 기분이 좋아져요',c:'fun',ok:()=>built.some(o=>B[o.k].cat==='fun')},
  {t:'🌾 「농사」에서 밭을 짓고 씨앗을 심어요',s:'마을지킴이가 밭 옆에서 E 키 · 물을 주면 쑥쑥',c:'farm',ok:()=>built.some(o=>o.k==='farmland'&&o.fm&&(o.fm.c||o.fm.ripe))||Object.keys(FARM.dex).length>0},
  {t:'📢 「주민 바람」을 눌러 보세요',s:'주민들이 바라는 걸 지어 주면 만족도가 올라가요',c:null,ok:()=>!!TUTS.wants}];
let TUTS={done:0,off:false,mini:false,wants:false};try{Object.assign(TUTS,JSON.parse(localStorage.getItem('grow_tut')||'{}'));}catch(e){}
const tutEl=document.createElement('div');tutEl.id='tut';document.body.appendChild(tutEl);
function tutSave(){try{localStorage.setItem('grow_tut',JSON.stringify(TUTS));}catch(e){}}
function tutShow(){if(DEMO||TUTS.off)return;tutEl.style.display='block';tutRender();}
function tutRender(){if(tutEl.style.display!=='block')return;const n=TUTS.done;document.querySelectorAll('#bar button.hint').forEach(b=>b.classList.remove('hint'));
  if(n>=TUT.length){tutEl.innerHTML=`<div class="hd"><span>처음 해보기 · 다 했어요</span><button id="tX">닫기 ✕</button></div><div class="now">🎉 기본은 다 익혔어요!</div><div class="sub">이제 마을을 키워 「시」까지 가 보세요 · 위쪽 마을 과제를 확인해요</div>`;
    document.getElementById('tX').onclick=()=>{TUTS.off=true;tutSave();tutEl.style.display='none';};return;}
  const T=TUT[n];tutEl.classList.toggle('mini',TUTS.mini);
  tutEl.innerHTML=`<div class="hd"><span>📋 처음 해보기 ${n}/${TUT.length}</span><button id="tM">${TUTS.mini?'펼치기 ▾':'접기 ▴'}</button><button id="tX">그만 보기 ✕</button></div>
    <div class="now">${T.t}</div><div class="sub">${T.s}</div><ol>${TUT.map((x,q)=>`<li class="${q<n?'ok':q===n?'cur':''}">${x.t.replace(/^\S+\s/,'')}</li>`).join('')}</ol>`;
  document.getElementById('tM').onclick=()=>{TUTS.mini=!TUTS.mini;tutSave();tutRender();};
  document.getElementById('tX').onclick=()=>{TUTS.off=true;tutSave();tutEl.style.display='none';document.querySelectorAll('#bar button.hint').forEach(b=>b.classList.remove('hint'));toast('처음 해보기를 껐어요 · 💾 저장 창에서 다시 켤 수 있어요');};
  if(T.c){const b=document.querySelector(`#bar button[data-c="${T.c}"]`);if(b&&openCat!==T.c)b.classList.add('hint');}}
function tutCheck(){if(DEMO||TUTS.off||tutEl.style.display!=='block')return;let ch=false;while(TUTS.done<TUT.length&&TUT[TUTS.done].ok()){TUTS.done++;ch=true;sfx('click');}
  if(ch){tutSave();if(TUTS.done<TUT.length)toast(`✅ 잘했어요! 다음 : ${TUT[TUTS.done].t}`);tutRender();}}
setInterval(()=>{try{tutCheck();if(tutEl.style.display==='block'&&!TUTS.mini){const T=TUT[TUTS.done];if(T&&T.c){const b=document.querySelector(`#bar button[data-c="${T.c}"]`);if(b)b.classList.toggle('hint',openCat!==T.c);}}}catch(e){}},1000);
{const _si=showInfo;showInfo=function(s){_si(s);if(s&&s.wants&&!TUTS.wants){TUTS.wants=true;tutSave();}};}
// 저장 창 : 「처음 해보기 다시 보기」 · 「새로 시작」
{const _rs=renderSave;renderSave=function(){_rs();if(DEMO)return;const b=document.createElement('button');b.textContent='📋 처음 해보기 다시 보기';b.onclick=()=>{TUTS={done:0,off:false,mini:false,wants:false};tutSave();closeInfo();tutShow();tutCheck();};iA.appendChild(b);
  const n=document.createElement('button');n.textContent='🆕 새로 시작 (시작 고르기)';n.onclick=()=>{if(n.dataset.k!=='1'){n.dataset.k='1';n.textContent='⚠ 지금 마을이 지워져요 · 한 번 더 누르세요';return;}
    try{localStorage.removeItem('grow_v3');localStorage.removeItem(ST_KEY);localStorage.removeItem('grow_tut');}catch(e){}location.href=location.pathname;};iA.appendChild(n);};}

// 켜질 때 : 캐릭터를 고른 뒤 시작 고르기 · 이어서 하던 마을이면 안내만
let stWait=true;{const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);if(!stWait)return;const pk=document.getElementById('pick');if(pk&&pk.style.display==='flex')return;stWait=false;
  if(needStart())startEl.style.display='flex';else tutShow();};}

// 1.0.9 : 물까지 거리 (가까운 물을 찾아 바깥으로 넓혀 가며 봄 · 못 찾으면 큰 값)
function waterDist(x,z){if(isWater(x,z))return 0;for(let r=4;r<=160;r+=4){const n=Math.max(8,Math.round(r*.8));for(let q=0;q<n;q++){const a=q/n*Math.PI*2;if(isWater(x+Math.cos(a)*r,z+Math.sin(a)*r))return r;}}return 1e4;}
