// GROW 2.5.2 — presentation-only UI grouping. Native tools, saves, tutorial and map remain intact.
(()=>{

const el=id=>document.getElementById(id), make=(tag,props={})=>Object.assign(document.createElement(tag),props);

const groups={build:['zone','home','shop','work'],road:['road'],fac:['trans','pub','edu','fun','farm','water','deco','land','heritage']};
const nav=make('div',{id:'growNav'});document.body.append(nav);
const navData=[['build','dig','건설'],['road','road','도로'],['fac','fun','시설물'],['admin','pub','행정'],['city','town','도시정보']];
const paths261={build:'<path d="M3 21V8l9-5 9 5v13M8 21v-5h8v5M8 10h2m4 0h2"/>',road:'<path d="M6 21 9 3m9 18L15 3M12 5v3m0 4v3m0 4v2"/>',fac:'<path d="M12 3 5 13h4l-5 6h16l-5-6h4L12 3Zm0 16v3"/>',admin:'<path d="m3 8 9-5 9 5H3Zm2 3v7m7-7v7m7-7v7M3 21h18"/>',city:'<path d="M4 20V4m0 16h17M8 16v-4m5 4V7m5 9V3"/>'};
let navActive=null;
for(const [k,ic,label] of navData){const b=make('button',{type:'button',title:label,innerHTML:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+paths261[k]+'</svg><span>'+label+'</span>'});b.dataset.group=k;b.onclick=()=>chooseGroup(k);nav.append(b);}
for(const b of bar.querySelectorAll('button')){const label=make('span',{textContent:b.dataset.n||b.title||b.dataset.c});b.append(label);}
// Tutorial points to the new visible parent category, rather than the hidden original bar.
const syncHints=()=>{const cat=bar.querySelector('button.hint')?.dataset.c;for(const b of nav.children)b.classList.toggle('hint',!!cat&&!!groups[b.dataset.group]?.includes(cat));};new MutationObserver(syncHints).observe(bar,{subtree:true,attributes:true,attributeFilter:['class']});syncHints();
function syncGroup(c){
 const k=Object.keys(groups).find(k=>groups[k].includes(c));
 if(!k)return;
 navActive=k;nav.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.group===k));
 for(const b of bar.querySelectorAll('button'))b.hidden=!groups[k].includes(b.dataset.c);
 bar.classList.add('grow-active');document.body.classList.add('grow-menu');
 // Fit the category selector to its actual number of rows.
 strip.style.setProperty('top',(bar.getBoundingClientRect().bottom+7)+'px','important');
}
function shut(){if(openCat){openCat=null;strip.style.display='none';}bar.classList.remove('grow-active');document.body.classList.remove('grow-menu');navActive=null;nav.querySelectorAll('button').forEach(b=>b.classList.remove('on'));bar.querySelectorAll('button').forEach(b=>b.classList.remove('on'));}
const nativeOpen=openStrip;openStrip=function(c){const was=openCat===c;nativeOpen(c);if(was){shut();return;}if(openCat===c)syncGroup(c);};
function chooseGroup(k){if(navActive===k){stopAll();shut();return;}shut();
 if(groups[k]){closeInfo();openStrip(k==='build'?'home':k==='fac'?'pub':'road');return;}
 stopAll();if(k==='admin'){showInfo({gov:1});return;}if(k==='city'){showInfo({gov:1});return;}}
const top=el('top'),extra=make('div',{id:'growExtras'});extra.hidden=true;document.body.append(extra);
const more=make('button',{id:'growMore',textContent:'⚙ 더보기',title:'캐릭터 · 그래픽 · 둘러보기 · 설정'});top.append(more);
const size=el('bSpriteGender')?.nextElementSibling;
for(const node of [el('bWho'),el('bSpriteGender'),size,el('bPlay'),el('bTour')])if(node?.tagName==='BUTTON')extra.append(node);
const qual=make('button',{textContent:'그래픽: '+QUALITY_NAMES[QUAL],title:'그래픽 품질 변경'});qual.onclick=()=>{setQuality({low:'mid',mid:'high',high:'ultra',ultra:'low'}[QUAL]);qual.textContent='그래픽: '+QUALITY_NAMES[QUAL];};extra.append(qual);
const adv=make('button',{textContent:'전광판 관리'});adv.onclick=()=>{extra.hidden=true;extra.style.display='none';ledOpen()};extra.append(adv);
TOUCH.onSet(()=>{const D=document.documentElement;if(!D.requestFullscreen)return;const f=make('button',{textContent:'전체 화면',title:'주소창을 감추고 크게 보기'});f.onclick=()=>{extra.hidden=true;extra.style.display='none';(document.fullscreenElement?document.exitFullscreen():D.requestFullscreen({navigationUI:'hide'})).catch(()=>toast('이 기기에서는 전체 화면을 쓸 수 없어요'));};extra.prepend(f);});   // 3.6.0 : 탭에서 주소창 감추기
const home=make('button',{textContent:'메인화면',title:'메인 메뉴로 돌아가기'});
home.onclick=()=>{if(DEMO){location.href='./menu.html';return;}if(confirm('현재 도시를 저장하고 메인화면으로 돌아갈까요?')){if(save()===true)location.href='./menu.html';else alert('도시를 저장하지 못했어요. 파일로 내보낸 다음 메인화면으로 돌아가 주세요.');}};extra.append(home);
more.onclick=()=>{extra.hidden=!extra.hidden;extra.style.display=extra.hidden?'none':'flex';};
extra.addEventListener('click',e=>{if(e.target.closest('#bWho,#bPlay,#bTour')){extra.hidden=true;extra.style.display='none';}});
canvas.addEventListener('pointerdown',()=>{extra.hidden=true;extra.style.display='none';});
const bottom=make('div',{id:'growBottom'});document.body.append(bottom);let lastCounts='';
function updateCounts(){if(!window.__ready)return;let h=0,s=0,p=0;for(const o of built){let c=B[o.k].cat;if(c==='home')h++;else if(c==='shop'||c==='work')s++;else if(c==='pub'||c==='edu'||c==='trans'||c==='fun')p++;}let k=[h,s,p].join();if(k===lastCounts)return;lastCounts=k;bottom.innerHTML='<span>🏠 주택 <b>'+h.toLocaleString()+'</b></span><span>🏪 상업·업무 <b>'+s.toLocaleString()+'</b></span><span>🌳 생활시설 <b>'+p.toLocaleString()+'</b></span>';}
setInterval(updateCounts,2000);
/* Only two real in-world screens in the demo. Editor is local/browser-persistent, no network. */
const modal=make('div',{id:'growLed'});modal.innerHTML=`<div class="inner" role="dialog" aria-modal="true" aria-label="전광판 관리"><h2>도시 전광판 관리</h2><label for="ledKind">전광판 위치</label><select id="ledKind"><option value="office">본사 고층빌딩 · 토지정보과</option><option value="department">솔빛 백화점</option></select><label for="ledSlide">광고 장면</label><select id="ledSlide"></select><div class="preview" id="ledPreview"><span></span><b></b><span></span></div><label for="ledTag">기관·상호</label><input id="ledTag" maxlength="42"><label for="ledMain">제목</label><input id="ledMain" maxlength="42"><label for="ledSub">안내 문구</label><input id="ledSub" maxlength="42"><label for="ledColor">배경색</label><input id="ledColor" type="color"><div class="row"><button class="primary" id="ledApply">적용하기</button><button id="ledFocus">현장 보기</button><button id="ledReset">기본 문구</button><button id="ledClose">닫기</button></div><small>이 브라우저에 저장됩니다. 다른 이용자의 광고까지 바뀌지는 않습니다.</small></div>`;document.body.append(modal);
const kind=el('ledKind'),slide=el('ledSlide'),fields=['ledColor','ledTag','ledMain','ledSub'].map(el);
function preview(){const p=el('ledPreview');p.style.background='linear-gradient(110deg,'+fields[0].value+',#172c48)';[...p.children].forEach((c,i)=>c.textContent=fields[i+1].value);}
function loadSlide(rebuild=false){const ads=growLED252.get(kind.value);if(rebuild){slide.replaceChildren(...ads.map((_,i)=>make('option',{value:String(i),textContent:'장면 '+(i+1)})));}const a=ads[Number(slide.value)||0];fields.forEach((e,i)=>e.value=a[i]);preview();}
fields.forEach(e=>e.addEventListener('input',preview));kind.onchange=()=>loadSlide(true);slide.onchange=()=>loadSlide();
function ledOpen(){stopAll();keysOff();modal.style.display='flex';loadSlide(true);}
function ledClose(){modal.style.display='none';keysOff();}
el('ledClose').onclick=ledClose;
el('ledApply').onclick=()=>{const a=growLED252.get(kind.value);a[Number(slide.value)||0]=fields.map(e=>e.value);growLED252.set(kind.value,a);toast('전광판 문구를 저장했어요');};
el('ledReset').onclick=()=>{growLED252.reset(kind.value);loadSlide(true);toast('기본 광고로 돌아왔어요');};
el('ledFocus').onclick=()=>{const o=built.find(o=>o.k===(kind.value==='office'?'hq':kind.value));if(!o){toast('해당 시설이 아직 없어요');return;}ledClose();closeInfo();shut();follow=false;bFollow.classList.remove('on');tour=false;bTour.classList.remove('on');const box=new THREE.Box3().setFromObject(o.g),p=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),angle=-o.rot*Math.PI/2;const y=kind.value==='office'?box.max.y-1.2:p.y+sz.y*.15,d=Math.max(14,sz.x*1.9);controls.target.set(p.x,y,p.z);camera.position.set(p.x+Math.sin(angle)*d,y+sz.y*.14+4,p.z+Math.cos(angle)*d);controls.update();};
modal.addEventListener('click',e=>{if(e.target===modal)ledClose();});
addEventListener('keydown',e=>{if(e.code==='Escape'){if(modal.style.display==='flex')ledClose();extra.hidden=true;extra.style.display='none';}},{capture:true});
const oldGov=govShow;govShow=function(){oldGov();const b=make('button',{textContent:'📺 전광판 관리'});b.onclick=ledOpen;iA.prepend(b);};
window.growUI252={nav,ledOpen,updateCounts};
})();
