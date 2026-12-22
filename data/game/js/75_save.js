// 내 땅 키우기 · 마을 저장 (0.5) : 저장 칸 3개 · 파일로 내보내기·불러오기 · 바탕화면에 앱으로 설치 · 새 마을
// 순서대로 불러옴 (index.html → 00_data → 10 … 80). 앞 파일의 이름(변수·함수)을 그대로 씀
let installEvt=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvt=e;});
let SAVE_OFF=false;   // 다른 마을을 열거나 새로 시작하려고 나가는 중 (떠나면서 옛 마을이 덮어쓰지 않게)
const SLOTS=3;let armed='';
function townJSON(){if(DEMO)return JSON.stringify(window.DEMO_DATA);save();return GROW.raw(PLACE)||'';}
function slotGet(n){try{return JSON.parse(GROW.unpack(localStorage.getItem('grow_slot'+n)||'null'));}catch(e){return null;}}
function stamp(){const d=new Date(),p=v=>String(v).padStart(2,'0');return`${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;}
function openTown(json){let k=PLACE;try{const m=JSON.parse(json).m;k=GROW.place(m)?m:'docheong';}catch(e){}if(!GROW.write(k,json)){toast('저장 공간이 모자라요');return;}try{const s=JSON.parse(json);GROW.note(k,{t:s.t||0,n:(s.b||[]).length,p:s.p,lv:s.lv||0});}catch(e){}SAVE_OFF=true;location.href=GROW.url(k);}   // 내 마을로 열기 (?demo 떼고 다시 열기)
function twice(id,fn,msg){if(armed===id){armed='';fn();}else{armed=id;toast(msg||'한 번 더 누르면 해요');setTimeout(()=>{if(armed===id)armed='';},4000);}}
function renderSave(){iT.textContent='💾 마을 저장';let h='';
  if(DEMO)h+='<div class="why">지금은 본보기 마을이에요. 저장 칸에 넣거나 「내 마을로 가져오기」를 하면 이어서 꾸밀 수 있어요</div>';
  h+='<div class="sub">저장 칸 (이 브라우저에 저장)</div>';
  for(let n=1;n<=SLOTS;n++){const s=slotGet(n),m=s&&s.meta;
    h+=`<div class="row"><span>칸 ${n}</span><b>${m?`${LEVELS[m.lv||0].ic} ${GROW.place(s.m)?GROW.place(s.m).n+' · ':''}${(m.pop||0).toLocaleString()}명 · ${m.saved}`:'비어 있음'}</b></div>`+
      `<div class="slotb"><button data-s="${n}">여기에 저장</button>${m?`<button data-l="${n}">불러오기</button>`:''}</div>`;}
  h+='<div class="sub">파일 · 앱</div><div class="why">파일로 내보내면 다른 PC·태블릿에서 불러오거나 친구에게 줄 수 있어요 (.grow 파일)</div>';
  iB.innerHTML=h;
  iA.innerHTML='<button id="svExp">📁 파일로 내보내기</button><button id="svImp">📂 파일 불러오기</button>'+(DEMO?'<button id="svMine">🏠 내 마을로 가져오기</button>':'<button id="svNew">🗑 새 마을</button>')+'<button id="svApp">📲 바탕화면에 설치</button><button id="svQ">🖥 화면 : '+QUALITY_NAMES[QUAL]+'</button><button id="svS">'+(SND?'🔊 효과음 켜짐':'🔇 효과음 꺼짐')+'</button><button id="svM">'+(BGM?'🎵 배경음악 켜짐':'🎵 배경음악 꺼짐')+'</button><button id="svLook">👕 캐릭터 꾸미기</button><button id="svEdge">'+(EDGE_ON?'🖱 화면 끝 이동 켜짐':'🖱 화면 끝 이동 꺼짐')+'</button>';
  iB.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const n=b.dataset.s,o=JSON.parse(townJSON()||'{}');o.meta={pop:POP,lv:TOWN_LV,saved:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})};
    const go=()=>{try{localStorage.setItem('grow_slot'+n,GROW.pack(JSON.stringify(o)));toast(`칸 ${n}에 저장했어요`);}catch(e){toast('저장 공간이 모자라요 · 파일로 내보내 주세요');}renderSave();};
    if(slotGet(n))twice('s'+n,go,`칸 ${n}에 덮어써요 · 한 번 더 누르세요`);else go();});
  iB.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>twice('l'+b.dataset.l,()=>{const s=slotGet(b.dataset.l);delete s.meta;openTown(JSON.stringify(s));},'지금 마을 대신 이 칸을 열어요 · 한 번 더 누르세요 (지금 마을은 먼저 다른 칸에 저장해 두세요)'));
  document.getElementById('svExp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([townJSON()],{type:'application/json'}));a.download=`${PN}_마을_${stamp()}.grow`;document.body.appendChild(a);a.click();a.remove();toast('다운로드 폴더에 마을 파일을 저장했어요');};
  document.getElementById('svImp').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='.grow,.json';f.onchange=()=>{const fr=new FileReader();
    fr.onload=()=>{try{const s=JSON.parse(fr.result);if(!s||!Array.isArray(s.b)||!Array.isArray(s.r)||!Array.isArray(s.R))throw 0;delete s.meta;openTown(JSON.stringify(s));}catch(e){toast('내 땅 키우기 마을 파일이 아니에요');}};fr.readAsText(f.files[0]);};f.click();};
  const bm=document.getElementById('svMine');if(bm)bm.onclick=()=>twice('mine',()=>openTown(JSON.stringify(window.DEMO_DATA)),'내 마을을 본보기 마을로 바꿔요 · 한 번 더 누르세요 (지금 내 마을은 먼저 저장 칸에)');
  document.getElementById('svQ').onclick=e=>{const n={low:'mid',mid:'high',high:'ultra',ultra:'low'}[QUAL];setQuality(n);e.target.textContent='🖥 화면 : '+QUALITY_NAMES[QUAL];toast(QUALITY_NAMES[QUAL]+' 모드 적용');};
  document.getElementById('svS').onclick=e=>{SND=!SND;localStorage.setItem('grow_snd',SND?'1':'0');if(SND)audio();e.target.textContent=SND?'🔊 효과음 켜짐':'🔇 효과음 꺼짐';};
  document.getElementById('svM').onclick=e=>{BGM=!BGM;localStorage.setItem('grow_bgm',BGM?'1':'0');if(BGM){audio();if(AC&&AC.state==='suspended')AC.resume();}e.target.textContent=BGM?'🎵 배경음악 켜짐':'🎵 배경음악 꺼짐';};
  document.getElementById('svLook').onclick=()=>showInfo({look:1});
  document.getElementById('svEdge').onclick=e=>{EDGE_ON=!EDGE_ON;localStorage.setItem('grow_edge',EDGE_ON?'1':'0');e.target.textContent=EDGE_ON?'🖱 화면 끝 이동 켜짐':'🖱 화면 끝 이동 꺼짐';};
  const bn=document.getElementById('svNew');if(bn)bn.onclick=()=>twice('new',()=>{SAVE_OFF=true;GROW.erase(PLACE);location.href=GROW.url(PLACE);},'지금 마을을 지우고 새로 시작해요 · 한 번 더 누르세요');
  document.getElementById('svApp').onclick=async()=>{if(installEvt){installEvt.prompt();const r=await installEvt.userChoice;installEvt=null;toast(r.outcome==='accepted'?'바탕화면에 「내 땅 키우기」가 생겼어요':'설치를 안 했어요');}
    else toast('주소창 오른쪽 「앱 설치」 단추를 누르거나, 이미 설치돼 있어요 (크롬·엣지)');};}
document.getElementById('bSave').onclick=()=>{if(sel&&sel.save){closeInfo();return;}stopAll();showInfo({save:1});};
