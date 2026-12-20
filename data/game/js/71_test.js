// ════════════════════════════════════════════════════════════════
// 71. 성능 시험판 (1.0.9) — ?demo=full 또는 주소 끝에 ?test
//   왼쪽 위에 초당 화면 수(FPS) · 그리기 횟수 · 삼각형 수 · 건물·주민·걷는 사람·차 수
//   「+50채」「+200채」 : 길 옆 빈 땅에 집·가게·일터를 더 지음
//   「자동 늘리기」 : 10초마다 50채씩 늘리다가 초당 20장 아래로 3번 연속 떨어지면 멈추고 그때 건물 수를 알려 줌
// ════════════════════════════════════════════════════════════════
const TEST_ON=(()=>{const q=new URLSearchParams(location.search);return DEMO||q.has('test');})();
if(TEST_ON){
  {const st=document.createElement('style');st.textContent=`
#perf{position:fixed;left:12px;top:64px;z-index:5;background:rgba(255,250,236,.95);border:2px solid #c9a46a;border-radius:10px;padding:8px 12px;font-size:13px;color:#4a2e12;min-width:210px;line-height:1.6}
#perf b{font-family:'Jua',sans-serif;font-weight:normal;font-size:20px}#perf .g{color:#2f9a4a}#perf .y{color:#c98a10}#perf .r{color:#c0392b}
#perf .bt{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}#perf button{font-size:13px;border:1px solid #c9a46a;border-radius:7px;background:#fff;padding:3px 8px;cursor:pointer;color:#4a2e12}#perf button.on{background:#6fb34a;color:#fff}
#perf .log{margin-top:4px;font-size:12px;color:#7a5a3a;max-width:240px}`;document.head.appendChild(st);}
  document.body.insertAdjacentHTML('beforeend',`<button id="pfOpen" style="position:fixed;left:12px;top:64px;z-index:6;padding:8px;border:1px solid #c9a46a;border-radius:8px;background:#fff8e8">성능 테스트</button><div id="perf" style="display:none;top:104px"><div><b id="pfF">-</b> 장/초 <small>(FPS)</small></div><div id="pfT"></div>
<div class="bt"><button id="pf50">+50채</button><button id="pf200">+200채</button><button id="pfAuto">자동 늘리기</button><button id="pfStop">중지</button><button id="pfCopy">결과 복사</button></div><div class="log" id="pfLog">초당 30장 넘으면 매끄러움 · 20장 아래면 끊겨 보여요</div></div>`);
  
  const PF={fr:0,t:0,fps:0,calls:0,tri:0,low:0,auto:false,autoT:0,hist:[]};
  const ADDK=[['house',22],['villa',16],['hanok',8],['aptL',10],['aptH',6],['officetel',3],['conv',8],['cafe',8],['rest',8],['pharm',3],['mall',5],['bank',2],['office',4],['factoryS',4],['warehouse',3]];
  const pickK=()=>{const s=ADDK.reduce((a,x)=>a+x[1],0);let r=Math.random()*s;for(const[k,w]of ADDK){r-=w;if(r<=0)return k;}return 'house';};
  function pfAdd(n){const ids=Object.values(RR).filter(R=>!R.gate&&R.path&&R.path.length>4).map(R=>R.id);if(!ids.length){toast('길이 없어요');return 0;}let made=0;
    for(let q=0;q<n*4&&made<n;q++){const k=pickK();if(!B[k])continue;const o=placeNear(k,[ids[Math.floor(Math.random()*ids.length)]]);if(o)made++;}
    refreshAll();return made;}
  function pfAdd1(){const ids=Object.values(RR).filter(R=>!R.gate&&R.path&&R.path.length>4).map(R=>R.id);if(!ids.length)return null;
    for(let q=0;q<4;q++){const k=pickK();if(!B[k])continue;const o=placeNear(k,[ids[Math.floor(Math.random()*ids.length)]]);if(o)return o;}return null;}
  const log=t=>{document.getElementById('pfLog').textContent=t;};
  PF.samples=[];PF.q=0;PF.qn=0;PF.last=0;PF.fail=0;   // 1.1.1 : 한꺼번에 짓지 않고 한 장면에 한 채씩 (멈칫 없이)
  const queue=n=>{PF.q+=n;PF.fail=0;log(`${PF.q}채 짓는 중…`);};
  document.getElementById('pf50').onclick=()=>queue(50);
  document.getElementById('pf200').onclick=()=>queue(200);
  document.getElementById('pfAuto').onclick=e=>{PF.auto=!PF.auto;if(!PF.auto)PF.q=0;PF.low=0;PF.autoT=0;e.target.classList.toggle('on',PF.auto);log(PF.auto?'10초마다 50채씩 늘려요 · 초당 20장 아래로 3번 떨어지면 멈춰요':'자동 늘리기를 멈췄어요');};
  const stop=()=>{PF.auto=false;PF.q=0;if(perfPending)refreshAll();document.getElementById('pfAuto').classList.remove('on');log('테스트 중지');};
  document.getElementById('pfOpen').onclick=()=>{const p=document.getElementById('perf');p.style.display=p.style.display==='none'?'block':'none';if(p.style.display==='none')stop();};
  document.getElementById('pfStop').onclick=stop;
  document.getElementById('pfCopy').onclick=()=>{const t='건물,주민,FPS,호출,삼각형,p99_ms,max_ms,chunk_count,chunk_max_ms,chunk_total_ms\n'+PF.hist.join('\n');if(navigator.clipboard)navigator.clipboard.writeText(t).catch(()=>prompt('결과 복사',t));else prompt('결과 복사',t);};
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();PF.last=0;PF.t=0;PF.fr=0;}});
  {const _fx=fxFrame;fxFrame=function(dt,now){_fx(dt,now);if(document.hidden||document.getElementById("perf").style.display==="none"){PF.last=0;if(perfPending)refreshAll();return;}
    if(PF.q>0){PF.q--;let added;perfBatch=true;try{added=pfAdd1();}finally{perfBatch=false;}if(added){PF.qn++;PF.fail=0;}else if(++PF.fail>=60){PF.q=0;PF.auto=false;document.getElementById("pfAuto").classList.remove("on");}if(PF.q===0){log(`${PF.fail>=60?"빈 부지 탐색 실패 · 중지 · ":""}${PF.qn}채 더 지었어요 · 지금 건물 ${built.length}채`);PF.qn=0;}}
    if(perfPending&&PF.q===0)refreshAll();
    PF.calls=renderer.info.render.calls;PF.tri=renderer.info.render.triangles;if(PF.last&&now>PF.last){PF.samples.push(now-PF.last);PF.fr++;PF.t+=(now-PF.last)/1000;}PF.last=now;
    if(PF.t>=1){PF.fps=PF.fr/PF.t;const times=PF.samples.splice(0).sort((a,b)=>a-b),p99=times[Math.max(0,Math.ceil(times.length*.99)-1)]||0,max=times.at(-1)||0;PF.fr=0;PF.t=0;PF.hist.push([built.length,RES.length,PF.fps.toFixed(1),PF.calls,PF.tri,p99.toFixed(2),max.toFixed(2),chunkPerf.count,chunkPerf.max.toFixed(2),chunkPerf.total.toFixed(2)].join(","));if(PF.hist.length>3600)PF.hist.shift();const f=Math.round(PF.fps),el=document.getElementById('pfF');el.textContent=f;el.className=f>=30?'g':f>=20?'y':'r';
      const walk=typeof drawn!=='undefined'?drawn.length:0,car=typeof drawnCars!=='undefined'?drawnCars.length:0;
      document.getElementById('pfT').innerHTML=`건물 ${built.length.toLocaleString()}채 · 주민 ${RES.length.toLocaleString()}명<br>걷는 사람 ${walk} · 차 ${car}<br>그리기 ${PF.calls.toLocaleString()}번 · 삼각형 ${(PF.tri/1000).toFixed(0)}천 개<br>프레임 p99 ${p99.toFixed(1)}ms · 최대 ${max.toFixed(1)}ms<br>구역 갱신 ${chunkPerf.count}회 · 최대 ${chunkPerf.max.toFixed(1)}ms`;
      chunkPerf.count=0;chunkPerf.max=0;chunkPerf.total=0;
      if(PF.auto){PF.autoT+=1;if(f<20)PF.low++;else PF.low=0;
        if(PF.low>=3){PF.auto=false;PF.q=0;document.getElementById('pfAuto').classList.remove('on');log(`건물 ${built.length}채 · 주민 ${RES.length}명에서 초당 ${f}장으로 떨어져 멈췄어요`);}
        else if(PF.autoT>=10&&PF.q===0){PF.autoT=0;queue(50);}}}};}
}
