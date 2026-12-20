// GROW 2.5.2 — presentation-only UI grouping. Native tools, saves, tutorial and map remain intact.
(()=>{
const style=document.createElement('style');style.textContent=`
:root{--grow-cream:#fffbed;--grow-line:#d7c697;--grow-ink:#354e3c;--grow-shadow:0 3px 12px #263c3024;--grow-top:62px}
body{--ia:#eab45b;--ib:#6daf75;--ik:#3f534d;--iw:#fff9e9}
#top{height:var(--grow-top)!important;box-sizing:border-box!important;background:linear-gradient(180deg,#fff9e8f5,#f4ead3f5)!important;border-bottom:1px solid #d3c49d!important;gap:8px!important;padding:6px 10px!important;box-shadow:0 1px 8px #223b2520;overflow:visible}
#top h1{display:block!important;flex:0 0 auto;min-width:92px;font:bold 27px 'Jua',sans-serif;color:#365b43!important;line-height:1;letter-spacing:1px;margin:0 3px 0 0!important;text-shadow:0 1px white}
#top h1 small{display:block;font:10px 'Gowun Dodum',sans-serif;color:#62765a;letter-spacing:0;text-align:left;margin-top:3px}
#top .stat,#top #clock{background:var(--grow-cream);border:1px solid #dfd4b6;border-radius:13px;padding:5px 8px!important;color:var(--grow-ink)!important;gap:4px!important;min-width:0!important;font-size:13px!important;box-sizing:border-box}
#top .stat b,#top #clock b{color:#355240!important;font-size:16px!important;min-width:0!important}
#top #clock small,#top #sVac{display:none!important}
#top #sLv{min-width:0!important}
#top button{border:1px solid #d7c697!important;background:#fffbed!important;color:#3d5748!important;box-shadow:none!important;padding:6px 10px!important;font-size:13px!important}
#top button.on:not(#growMore){background:#6da66f!important;color:#fff!important;border-color:#598b59!important}
#top #speed button.on{background:#e6ac57!important;border-color:#cb9548!important;color:#493919!important}
#top #speed button{width:29px!important;height:29px!important;padding:0!important}
#top .sp{min-width:0;flex:1 1 0}
#skBand{display:none}
#growNav{position:fixed;left:12px;top:76px;display:flex;flex-direction:column;gap:7px;z-index:4;width:70px}
#growNav button{border:1px solid var(--grow-line);background:var(--grow-cream);box-shadow:var(--grow-shadow);border-radius:16px;height:64px;width:70px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:3px;font:15px 'Jua',sans-serif;color:#36513f}
#growNav button svg{width:29px;height:29px}
#growNav button:hover{background:#ffefcb}
#growNav button.hint{outline:3px solid #e9bc49;outline-offset:1px}
#growNav button.on{background:#dceccf;border:2px solid #6daa72;color:#2d5a39}
#bar{display:none!important;transform:none!important;left:94px!important;top:76px!important;bottom:auto!important;position:fixed!important;width:270px;box-sizing:border-box;border:1px solid var(--grow-line)!important;background:var(--grow-cream)!important;border-radius:13px!important;box-shadow:var(--grow-shadow)!important;padding:7px!important;gap:4px!important;flex-wrap:wrap;justify-content:flex-start;max-height:120px;overflow:auto;z-index:4}
#bar.grow-active{display:flex!important}
#bar button{width:auto!important;height:32px!important;min-width:0;padding:4px 7px!important;gap:3px;display:flex!important;flex-direction:row!important;justify-content:flex-start!important;border-radius:8px!important;border:1px solid #e3d9be!important;background:#f8efda!important;white-space:nowrap;font-size:12px!important;color:#395742!important;box-shadow:none!important}
#bar button[hidden]{display:none!important}
#bar button.on,#bar button.on:hover{background:#cfe5c3!important;border:1px solid #81af79!important;--ia:#e9a23b;--ik:#354e3c;--iw:#fff6dd;--ib:#6fb34a}
#bar button span{display:inline!important;font:12px 'Jua'}
#bar button svg.ic{width:19px!important;height:19px!important}
#bar button::after{display:none!important}
#strip{left:94px!important;top:153px!important;bottom:auto!important;transform:none!important;width:270px!important;max-width:270px!important;max-height:calc(100vh - 320px)!important;box-sizing:border-box!important;padding:8px!important;border-radius:14px!important;background:var(--grow-cream)!important;border:1px solid var(--grow-line)!important;box-shadow:var(--grow-shadow)!important;justify-content:flex-start!important;align-content:flex-start;gap:5px!important;z-index:4}
#strip .cd{box-sizing:border-box;width:calc(50% - 3px)!important;min-height:91px;padding:5px!important;border-radius:9px!important;border:1px solid #ede1c6!important;background:#fffdf5!important}
#strip .cd:hover,#strip .cd.on{background:#e6efd9!important}
#strip .cd img,#strip .cd .tico{width:48px!important;height:48px!important}
#strip .cd .tico svg.ic{width:35px!important;height:35px!important}
#strip .cd small{font-size:10px!important;line-height:1.25}
#strip .cd b{font-size:13px!important;color:#37533d}
#info{background:var(--grow-cream)!important;border:1px solid var(--grow-line)!important;box-shadow:var(--grow-shadow)!important;top:76px!important}
#info h3{background:#e2ebd4!important;border:0!important}#info h3 #iT,#info h3 button{color:#395742!important;text-shadow:none!important}
#skMini{left:12px!important;bottom:32px!important;width:132px!important;height:132px!important;border-radius:17px!important;background:#fffbed!important;box-shadow:0 0 0 1px #d3c39b,0 3px 12px #263c3033!important}
#skMini canvas{left:6px!important;top:6px!important;width:120px!important;height:120px!important;border-radius:12px!important}
#skMini .n{background:#64835b!important;top:1px!important}
#skRci{left:154px!important;bottom:32px!important;height:78px!important;border:1px solid var(--grow-line)!important;box-shadow:var(--grow-shadow)!important;background:var(--grow-cream)!important;border-radius:12px}
#news{left:12px!important;bottom:177px!important;max-width:300px!important;font-size:12px!important;background:var(--grow-cream)!important;border-width:1px 1px 1px 4px!important;box-shadow:var(--grow-shadow)!important}
#tools{right:12px!important;bottom:32px!important;gap:6px!important}
#tools button{background:var(--grow-cream)!important;color:#395742!important;border:1px solid var(--grow-line)!important;box-shadow:var(--grow-shadow)!important;border-radius:13px!important;width:51px!important;height:51px!important}
#tools button svg.ic{width:24px!important;height:24px!important}
#tools button.on{background:#b94239!important;color:white!important}
#growBottom{position:fixed;bottom:32px;left:50%;transform:translateX(-50%);z-index:3;display:flex;gap:5px;pointer-events:none}
#growBottom>span{padding:8px 12px;background:var(--grow-cream);border:1px solid var(--grow-line);border-radius:13px;box-shadow:var(--grow-shadow);font:13px 'Jua';color:#38533d;white-space:nowrap}
#growBottom b{font-weight:normal;color:#38533d;font-size:16px}
#pfOpen{left:auto!important;right:12px!important;top:76px!important;font-size:12px!important}
#perf{left:auto!important;right:12px!important;top:112px!important}
#tut{left:94px!important;top:76px!important;max-width:260px}
body.grow-menu #tut{display:none!important}
#mode{top:76px!important;bottom:auto!important;max-width:calc(100vw - 394px);white-space:normal}
#toast{top:78px!important}
#growExtras{position:fixed;right:12px;top:67px;z-index:7;display:none;flex-wrap:wrap;gap:7px;width:242px;box-sizing:border-box;padding:10px;background:var(--grow-cream);border:1px solid var(--grow-line);border-radius:14px;box-shadow:var(--grow-shadow)}
#growExtras button{font-size:13px;padding:7px;border:1px solid #d7c697;background:#f8efda;border-radius:10px;flex:1 1 44%;color:#395742;display:flex!important;align-items:center;justify-content:center;gap:4px}
#growExtras button.on{background:#72a975;color:#fff}
#growExtras .lt{display:inline!important}
#growExtras #bTour[style*="display: none"]{display:none!important}
#growExtras[hidden]{display:none!important}
#growLed{position:fixed;inset:0;z-index:10;background:#243b3460;align-items:center;justify-content:center;padding:15px;display:none}
#growLed .inner{background:#fffbed;border:1px solid #d5c69b;border-radius:20px;width:min(570px,95vw);max-height:86vh;overflow:auto;padding:18px;box-sizing:border-box;box-shadow:0 16px 60px #172c3e55}
#growLed h2{margin:0 0 13px;font:24px 'Jua';color:#36523e}#growLed label{display:block;font-size:13px;color:#536b54;margin:8px 0 4px}
#growLed input,#growLed select{font:inherit;padding:7px;border:1px solid #d7c697;border-radius:8px;background:white;box-sizing:border-box;width:100%;user-select:text;touch-action:auto}
#growLed input[type=color]{width:75px;height:37px}
#growLed .row{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:12px}
#growLed button{border:1px solid #d7c697;border-radius:9px;background:#f9efda;color:#34513e;padding:8px 12px;font:14px 'Jua'}
#growLed button.primary{background:#659d68;color:white;border-color:#659d68}
#growLed .preview{height:112px;border:6px solid #29343f;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:white;text-align:center;padding:4px;box-sizing:border-box}
#growLed .preview b{font:22px 'Jua';color:#fff8c9}
#growLed .preview span{font-size:13px}
body.playing #growNav,body.playing #growBottom,body.playing #bar,body.playing #strip{display:none!important}
@media(max-height:770px){#growNav{gap:4px}#growNav button{height:52px}#growNav button svg{width:24px;height:24px}#skMini{width:104px!important;height:104px!important}#skMini canvas{width:92px!important;height:92px!important}#skRci{left:124px!important}#news{bottom:148px!important}}
@media(max-width:1180px){#top{gap:4px!important}#top h1{min-width:72px;font-size:22px}#top h1 small{font-size:8px}#top .stat,#top #clock{padding:4px!important;font-size:11px!important}#top .stat b{font-size:14px!important}#top #speed button{width:25px!important;height:25px!important}#growBottom{display:none}}
@media(max-width:780px){:root{--grow-top:92px}#top{height:auto!important;min-height:92px;flex-wrap:wrap!important;justify-content:flex-start}#growNav{top:105px;width:52px;left:6px}#growNav button{width:52px;height:50px;border-radius:10px;font-size:12px}#growNav button svg{width:22px;height:22px}#bar,#strip{left:64px!important;width:219px!important;max-width:219px!important}#bar{top:105px!important}#strip{top:182px!important;max-height:calc(100vh - 325px)!important}#growExtras{top:100px}#pfOpen{top:100px!important}#mode{max-width:calc(100vw - 30px);top:100px!important}#tut{left:64px!important;top:105px!important}#info{top:auto!important;bottom:92px!important;left:64px!important;right:8px!important;width:auto!important}#news{display:none!important}#skRci{display:none!important}}
`;document.head.append(style);
const el=id=>document.getElementById(id), make=(tag,props={})=>Object.assign(document.createElement(tag),props);
const title=document.querySelector('#top h1');title.innerHTML='GROW<span style="color:#78ad70">●</span><small>경북형 도시건설</small>';
const groups={build:['zone','home','shop','work'],road:['road'],fac:['trans','pub','edu','fun','farm','water','deco','land']};
const nav=make('div',{id:'growNav'});document.body.append(nav);
const navData=[['build','dig','건설'],['road','road','도로'],['fac','fun','시설물'],['admin','pub','행정'],['city','town','도시정보']];
let navActive=null;
for(const [k,ic,label] of navData){const b=make('button',{type:'button',title:label,innerHTML:skIcon(ic)+'<span>'+label+'</span>'});b.dataset.group=k;b.onclick=()=>chooseGroup(k);nav.append(b);}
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
more.onclick=()=>{extra.hidden=!extra.hidden;extra.style.display=extra.hidden?'none':'flex';};
extra.addEventListener('click',e=>{if(e.target.closest('#bWho,#bPlay,#bTour')){extra.hidden=true;extra.style.display='none';}});
canvas.addEventListener('pointerdown',()=>{extra.hidden=true;extra.style.display='none';});
const bottom=make('div',{id:'growBottom'});document.body.append(bottom);let lastCounts='';
function updateCounts(){if(!window.__ready)return;let h=0,s=0,p=0;for(const o of built){let c=B[o.k].cat;if(c==='home')h++;else if(c==='shop'||c==='work')s++;else if(c==='pub'||c==='edu'||c==='trans'||c==='fun')p++;}let k=[h,s,p].join();if(k===lastCounts)return;lastCounts=k;bottom.innerHTML='<span>🏠 주택 <b>'+h.toLocaleString()+'</b></span><span>🏪 상업·업무 <b>'+s.toLocaleString()+'</b></span><span>🌳 생활시설 <b>'+p.toLocaleString()+'</b></span>';}
setInterval(updateCounts,2000);
/* Only two real in-world screens in the demo. Editor is local/browser-persistent, no network. */
const modal=make('div',{id:'growLed'});modal.innerHTML=`<div class="inner" role="dialog" aria-modal="true" aria-label="전광판 관리"><h2>도시 전광판 관리</h2><label for="ledKind">전광판 위치</label><select id="ledKind"><option value="office">포레 오피스 · 토지정보과</option><option value="department">루미 백화점</option></select><label for="ledSlide">광고 장면</label><select id="ledSlide"></select><div class="preview" id="ledPreview"><span></span><b></b><span></span></div><label for="ledTag">기관·상호</label><input id="ledTag" maxlength="42"><label for="ledMain">제목</label><input id="ledMain" maxlength="42"><label for="ledSub">안내 문구</label><input id="ledSub" maxlength="42"><label for="ledColor">배경색</label><input id="ledColor" type="color"><div class="row"><button class="primary" id="ledApply">적용하기</button><button id="ledFocus">현장 보기</button><button id="ledReset">기본 문구</button><button id="ledClose">닫기</button></div><small>이 브라우저에 저장됩니다. 다른 이용자의 광고까지 바뀌지는 않습니다.</small></div>`;document.body.append(modal);
const kind=el('ledKind'),slide=el('ledSlide'),fields=['ledColor','ledTag','ledMain','ledSub'].map(el);
function preview(){const p=el('ledPreview');p.style.background='linear-gradient(110deg,'+fields[0].value+',#172c48)';[...p.children].forEach((c,i)=>c.textContent=fields[i+1].value);}
function loadSlide(rebuild=false){const ads=growLED252.get(kind.value);if(rebuild){slide.replaceChildren(...ads.map((_,i)=>make('option',{value:String(i),textContent:'장면 '+(i+1)})));}const a=ads[Number(slide.value)||0];fields.forEach((e,i)=>e.value=a[i]);preview();}
fields.forEach(e=>e.addEventListener('input',preview));kind.onchange=()=>loadSlide(true);slide.onchange=()=>loadSlide();
function ledOpen(){stopAll();keysOff();modal.style.display='flex';loadSlide(true);}
function ledClose(){modal.style.display='none';keysOff();}
el('ledClose').onclick=ledClose;
el('ledApply').onclick=()=>{const a=growLED252.get(kind.value);a[Number(slide.value)||0]=fields.map(e=>e.value);growLED252.set(kind.value,a);toast('전광판 문구를 저장했어요');};
el('ledReset').onclick=()=>{growLED252.reset(kind.value);loadSlide(true);toast('기본 광고로 돌아왔어요');};
el('ledFocus').onclick=()=>{const o=built.find(o=>o.k===kind.value);if(!o){toast('해당 시설이 아직 없어요');return;}ledClose();closeInfo();shut();follow=false;bFollow.classList.remove('on');tour=false;bTour.classList.remove('on');const box=new THREE.Box3().setFromObject(o.g),p=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3()),angle=-o.rot*Math.PI/2;const y=kind.value==='office'?box.max.y-1.2:p.y+sz.y*.15,d=Math.max(14,sz.x*1.9);controls.target.set(p.x,y,p.z);camera.position.set(p.x+Math.sin(angle)*d,y+sz.y*.14+4,p.z+Math.cos(angle)*d);controls.update();};
modal.addEventListener('click',e=>{if(e.target===modal)ledClose();});
addEventListener('keydown',e=>{if(e.code==='Escape'){if(modal.style.display==='flex')ledClose();extra.hidden=true;extra.style.display='none';}},{capture:true});
const oldGov=govShow;govShow=function(){oldGov();const b=make('button',{textContent:'📺 전광판 관리'});b.onclick=ledOpen;iA.prepend(b);};
window.growUI252={nav,ledOpen,updateCounts};
})();
