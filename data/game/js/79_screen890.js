// 8.9.0 : 화면 정리 — 왼쪽은 도시 만들기, 오른쪽은 내가 놀기, 설정은 메뉴(Esc)
//   · 새 기능을 만들지 않고, 흩어져 있던 단추를 한곳에 모아 그대로 이어 줌 (원래 단추는 숨겨 두고 대신 눌러 줌)
//   · 도시 감상(Tab) : 메뉴와 이름표를 모두 숨기고 도시만 봄. 사진도 찍음
const SCREEN890=(()=>{
 const $=id=>document.getElementById(id),B9=document.body,mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;},btn=(p,x,f,c)=>{const b=mk('button',c,x);b.type='button';b.onclick=f;p.append(b);return b;};
 const svg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
 const IC={walk:'<circle cx="13" cy="4.2" r="2"/><path d="m9 21 2.500-6L9 12.500l1.500-5L14 9l1.500 2.500H18M10.500 7.500 7 9.500v3M11.500 15l3.500 2 1 4"/>',me:'<path d="M5 9.500C5 5.600 8 3 12 3s7 2.600 7 6.500M6 10a6 6 0 0 0 12 0M4.500 21c.6-3.300 3.600-4.500 7.500-4.500s6.900 1.200 7.500 4.500M9.500 10.500v.6M14.500 10.500v.6"/>',go:'<path d="M12 15.500c-3.600-1.600-5.500-4.200-5.500-7.200a5.500 5.500 0 0 1 11 0c0 3-1.900 5.600-5.500 7.200ZM10.700 17.500h2.600L12 15.500zM12 17.500c0 1.800-1.800 1.600-1.200 4M10 6.300A2.600 2.600 0 0 0 8.900 8"/>',trip:'<circle cx="12" cy="10" r="7"/><path d="M12 3v14M5 10h14M7 5l10 10M17 5 7 15M12 17l-4 4M12 17l4 4M6.500 21h11"/>',look:'<circle cx="12" cy="12" r="3"/><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>',find:'<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',play:'<path d="M5 12.500V9.800a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2.700M4.500 12.500h15l.8 4.600a2.300 2.300 0 0 1-4.300 1.500l-.9-1.600H8.900L8 18.600a2.300 2.300 0 0 1-4.300-1.500zM9 7.800v3M7.500 9.300h3M15.200 9.300h.1"/>'};
 const css=`
#top #bFollow,#top #bTour,#top #grow271launch,#top #growMore,#growExtras,#pfOpen{display:none!important}
#top button.t890{display:flex;align-items:center;gap:5px;white-space:nowrap}#top button.t890 svg{width:18px;height:18px;flex:none}#top #menu890b{background:#3e6955!important;color:#fffbee!important;border-color:#3e6955!important}#top #menu890b small{font:inherit;font-size:.8em;opacity:.8}
#growPlay{position:fixed;right:12px;top:76px;display:flex;flex-direction:column;gap:7px;z-index:3;width:74px}
#growPlay button{border:1px solid var(--grow-line);background:var(--grow-cream);box-shadow:var(--grow-shadow);border-radius:16px;height:64px;width:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px;font:15px/1.15 'Jua',sans-serif;color:var(--grow-ink);cursor:pointer}
#growPlay svg{width:30px;height:30px;color:#4d7a63}#growPlay button:hover{background:#ffefcb}#growPlay button.on{background:#dce9de;border-color:#789d87}#growPlay button.big{height:86px;background:#dfb263;border-color:#c39443;color:#39290f}#growPlay button.big svg{width:36px;height:36px;color:#39290f}#growPlay button.big:hover{background:#ebc176}
#growNav .n890{display:none}
body.grow-night #growPlay button:not(.big){background:#344552;color:#fff7e8;border-color:#637583}body.grow-night #growPlay button:not(.big) svg{color:#bfe0cd}body.grow-night #growPlay button.on{background:#435a50}
#growPlay button.bk925,body.playing #growPlay button:not(.bk925),body.playing.gm #growPlay,body.con850 #growPlay{display:none}body.playing:not(.gm) #growPlay button.bk925{display:flex}
@media(max-height:770px){#growPlay{gap:4px}#growPlay button{height:53px}#growPlay svg{width:25px;height:25px}#growPlay button.big{height:72px}#growPlay button.big svg{width:30px;height:30px}}
@media(min-width:781px){body:not(.gm) :is(#info,#grow271menu,#grow270search,#grow268panel,#grow270sound,#perf,#grow273panel){right:100px!important}}
#menu890{position:fixed;inset:0;z-index:10080;display:flex;align-items:center;justify-content:center;background:rgba(32,36,41,.55);font-family:Jua,JuaFull,sans-serif;color:#39382e}#menu890[hidden]{display:none}
#menu890>div{width:min(430px,92vw);max-height:92vh;overflow:auto;box-sizing:border-box;padding:24px 30px 20px;background:#fffbee;border-radius:18px;box-shadow:0 12px 40px #0006}
#menu890 h2{font-weight:400;font-size:27px;text-align:center;margin:0}#menu890 p{margin:4px 0 14px;text-align:center;font-size:16px;color:#847d66}
#menu890 button{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:54px;padding:6px 6px;border:0;border-bottom:1px solid #e6dcc2;background:none;font:20px Jua,JuaFull,sans-serif;color:#39382e;cursor:pointer;text-align:left}#menu890 button:hover{background:#f6eeda}#menu890 button small{font:inherit;font-size:15px;color:#847d66;text-align:right}
#menu890 button.go{justify-content:center;background:#3e6955;color:#fffbee;border:0;border-radius:13px;min-height:58px;font-size:22px;margin-bottom:6px}#menu890 button.go:hover{background:#4a7c65}#menu890 button.end{justify-content:center;border:0;color:#7a725a;font-size:18px;margin-top:4px}
#menu890 dl{display:grid;grid-template-columns:auto 1fr;gap:9px 18px;margin:4px 6px 14px;font-size:18px}#menu890 dt{color:#3e6955}#menu890 dd{margin:0}
@media(max-height:560px){#menu890>div{padding:12px 22px 8px}#menu890 h2{font-size:21px}#menu890 p{margin:0 0 4px;font-size:14px}#menu890 button{min-height:42px;font-size:17px}#menu890 button.go{min-height:44px;font-size:19px;margin-bottom:2px}#menu890 dl{gap:4px 14px;font-size:15px}}
body.view890>*:not(#c):not(#view890):not(#toast){visibility:hidden!important}
#view890{position:fixed;right:16px;bottom:16px;z-index:10079;display:flex;gap:8px;transition:opacity .5s}#view890[hidden]{display:none}#view890.dim{opacity:.22}#view890:hover{opacity:1}#view890 button{border:0;border-radius:12px;background:rgba(255,251,238,.92);color:#39382e;font:17px Jua,JuaFull,sans-serif;padding:11px 16px;cursor:pointer;box-shadow:0 2px 8px #0003}
body.gm #playPick510 .gos{position:sticky;bottom:-12px;padding:8px 0;background:#fffaf0;white-space:nowrap}body.gm #playPick510 .gos .go{position:static;margin-top:0}@media(max-width:509px){#playPick510 .gos .go{padding-left:14px!important;padding-right:14px!important;font-size:18px!important}}
#playPick510 .go2{margin-left:10px;background:#dfb263!important;color:#39290f!important}
body.gm #top #gmHead #gmHeal{display:none!important}body.gm #menu890b small{display:none}
body.gm #growPlay{top:calc(var(--head) + 5px);right:var(--sr);width:64px;gap:2px;padding:4px;border:1px solid var(--line);border-radius:20px;background:var(--paper);box-shadow:var(--shade);z-index:8;box-sizing:border-box}
body.gm #growPlay button{width:100%;height:56px;border:0!important;box-shadow:none;background:transparent;border-radius:15px;font-size:13px;color:var(--ink)}body.gm #growPlay button.big{background:#dfb263;color:#39290f;height:66px}body.gm #growPlay button.on{background:#356c57;color:#fff}body.gm #growPlay button.on svg{color:#fff}body.gm #growPlay svg,body.gm #growPlay button.big svg{width:23px;height:23px}
body.gm:is(.gm-open,.grow-menu,.gm-mode,.gm-info) #growPlay{display:none!important}
@media(min-width:760px) and (min-height:520px){body.gm :is(#growExtras,#grow268panel,#grow270search,#grow270sound,#grow271menu,#grow273panel,#perf){right:calc(var(--sr) + 72px)!important}}
@media(max-width:759px),(max-height:519px){body.gm #growNav .n890{display:flex}body.gm:not(.play890) #growPlay{display:none}
body.gm #growPlay{top:auto;bottom:calc(var(--dock) + 6px);left:var(--sl);right:var(--sr);width:auto;flex-direction:row;z-index:16}body.gm #growPlay button,body.gm #growPlay button.big{flex:1 1 0;min-width:0;height:62px}body.gm.play890 :is(#joy,#gmRotate,#gamePins,.gs-bubble){visibility:hidden!important}}
@media(orientation:landscape) and (min-width:510px) and (max-height:519px){body.gm #growPlay{left:var(--rail);right:auto;width:min(430px,calc(100vw - var(--rail) - var(--sr)));bottom:var(--dock)}}`;
 let menu=null,box=null,view=null,sub='',old=null,on=false,vt=0;
 const vis=id=>{const e=typeof id==='string'?$(id):id;return!!e&&!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';};
 const ext=t=>[...$('growExtras').querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t)),after=t=>{const b=ext(t);return b?b.textContent.split(':').pop().trim():'';};
 const away=()=>typeof MYHOME!=='undefined'&&MYHOME.on||typeof VOYAGE!=='undefined'&&VOYAGE.on||typeof FISHING!=='undefined'&&FISHING.on||grow270.active()||HERO320.open;   // 다른 화면에 가 있음
 const OPEN=['info','pick','start','playPick','growLed','mapPick','dex330','date380','dokCard','grow268panel','grow268heal','grow271menu','grow270search','grow270sound','grow273panel','grow273walk','playPick510'];
 const modal=()=>vis('pick')||vis('start')||vis('playPick')||vis('growLed')||vis('mapPick')||vis('dex330')||vis('date380')||vis('playPick510')||vis('insTour')||!!document.querySelector('.in-card')&&vis(document.querySelector('.in-card'));
 const busy=()=>away()||!!mode||!!ghost||!!openCat||PLAY.on||modal()||OPEN.some(vis)||!!document.querySelector('#road241 [data-tool].on')&&vis('road241');
 const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'');

 // ── 메뉴 (Esc) ── 열려 있는 동안 도시의 시간은 멈춤
 function open(){if(on||away())return;if(typeof KEEPER910!=='undefined')KEEPER910.close();if(view&&!view.hidden)look(false);on=true;sub='';old=speed;speed=0;stopAll();closeInfo();B9.classList.remove('play890');menu.hidden=false;draw();const b=box.querySelector('button');if(b&&!TOUCH.on)b.focus({preventScroll:true});}
 function close(){if(!on)return;on=false;menu.hidden=true;if(speed===0)speed=old;}
 const row=(t,s,f,c)=>{const b=btn(box,t,f,c);if(s)b.append(mk('small','',s));return b;},pass=f=>()=>{close();f();};
 function draw(){box.replaceChildren();const back=()=>{sub='';draw();};
  if(sub==='screen'){box.append(mk('h2','','화면'),mk('p','','누르면 바로 바뀌어요'));const set=(t,n)=>{if(ext(n))row(t,after(n),()=>{ext(n).click();draw();});};set('그래픽','그래픽');set('선명도','선명도');{const b=[...$('growExtras').querySelectorAll('button')].find(b=>/^(크게|작게)$/.test(b.textContent.trim()));if(b&&hero)row('주인공 크기',b.textContent.trim()==='크게'?'보통':'크게',()=>{b.click();draw();});}
   const D=document.documentElement;if(D.requestFullscreen)row('전체 화면',document.fullscreenElement?'켜짐':'꺼짐',()=>{(document.fullscreenElement?document.exitFullscreen():D.requestFullscreen({navigationUI:'hide'})).then(()=>setTimeout(()=>{if(on)draw();},80)).catch(()=>toast('이 기기에서는 전체 화면을 쓸 수 없어요'));});
   if($('pfOpen'))row('성능 테스트','진단 복사',pass(()=>$('pfOpen').click()));row('돌아가기','',back,'end');return;}
  if(sub==='help'){box.append(mk('h2','','조작법'));const d=mk('dl');d.style.marginTop='16px';for(const[a,b]of TOUCH.on?[['한 손가락','지도 옮기기'],['두 손가락','크게 · 작게'],['회전 단추','한 손가락으로 돌리기'],['둥근 막대','지킴이 걷기'],['건물 누르기','정보 보기']]:[['왼쪽 끌기','돌리기'],['오른쪽 끌기','지도 옮기기'],['휠','크게 · 작게'],['WASD','지킴이 달리기'],['Space','뛰기'],['E','가까운 것 살펴보기'],['M','주인공 크기'],['Tab','도시 감상'],['Esc','닫기 · 메뉴']])d.append(mk('dt','',a),mk('dd','',b));box.append(d);
   if(!DEMO)row('「처음 해보기」 다시 하기','',pass(()=>{TUTS={done:0,off:false,mini:false,wants:false};tutSave();tutShow();tutCheck();}));row('돌아가기','',back,'end');return;}
  box.append(mk('h2','','잠깐 쉬어 가요'),mk('p','',`${PN} · ${($('clock').textContent.match(/\d+\.\d+\.\d+/)||[''])[0].replace(/^(\d+)\.(\d+)\.(\d+)$/,'$1년 $2월 $3일')}`));
  btn(box,'계속하기',close,'go');row('저장 · 불러오기',DEMO?'':'칸 3개 · 파일',pass(()=>$('bSave').click()));row('소리','효과음 · 교통 · 환경',pass(()=>ext('소리 설정').click()));row('화면','그래픽 · 크기 · 전체 화면',()=>{sub='screen';draw();});row('도시 감상',TOUCH.on?'메뉴 숨기기':'Tab',pass(()=>look(true)));row('조작법',DEMO?'':'처음 해보기',()=>{sub='help';draw();});row('메인화면으로','',()=>{const f=ext('메인화면');close();f.click();},'end');}

 // ── 도시 감상 (Tab) ──
 function look(v){if(v&&(away()||modal()))return;if(v){close();stopAll();if($('grow271menu'))$('grow271menu').hidden=true;}B9.classList.toggle('view890',v);B9.classList.toggle('grow271-hide',v);view.hidden=!v;view.classList.remove('dim');clearTimeout(vt);if(v){vt=setTimeout(()=>view.classList.add('dim'),3200);toast(TOUCH.on?'메뉴를 숨겼어요. 오른쪽 아래를 누르면 돌아와요':'메뉴를 숨겼어요. Tab 이나 Esc 를 누르면 돌아와요');}}
 function photo(){FX.render();canvas.toBlob(b=>{if(!b)return;const a=mk('a');a.href=URL.createObjectURL(b);a.download=`GROW_${PN}_${stamp()}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('사진을 저장했어요');});}

 // 키보드 : 가장 먼저 받음 (00_data). 열린 것이 있으면 원래대로 그것부터 닫히고, 아무것도 없을 때만 메뉴
 function key(e){if(!menu||!window.__ready)return;const esc=e.code==='Escape'||e.key==='Escape',tab=e.code==='Tab'||e.key==='Tab',eat=()=>{e.stopImmediatePropagation();e.preventDefault();};
  if(on){if(esc){eat();if(!e.repeat){if(sub){sub='';draw();}else close();}}else if(!tab&&!/^(Enter|Space|F\d+)$/.test(e.code))e.stopImmediatePropagation();else if(!/^F/.test(e.code))e.stopImmediatePropagation();return;}
  if(typeof KEEPER910!=='undefined'&&KEEPER910.on){if(esc&&!typing(e)){eat();KEEPER910.close();}else if(!typing(e))e.stopImmediatePropagation();return;}
  if(!view.hidden){if(esc||tab){eat();if(!e.repeat)look(false);}return;}
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(tab){if(typing(e)||away()||modal())return;eat();look(true);return;}
  if(esc&&!typing(e)){if(vis('insTour')){eat();INSIDE380.tour();return;}if(!busy()){eat();open();}}}

 function ui(){B9.append(Object.assign(mk('style'),{textContent:css}));const top=$('top');
  const f=btn(top,'',()=>ext('건물 찾기').click(),'t890');f.innerHTML=svg(IC.find)+'건물 찾기';f.id='find890';f.title='이름이나 주소로 건물 찾기';const m=btn(top,'',open,'t890');m.id='menu890b';m.innerHTML=svg(IC.menu)+`<span>${TOUCH.on?'설정':'메뉴'}</span>`+(TOUCH.on?'':' <small>Esc</small>');m.title='저장 · 소리 · 화면 · 조작법 · 메인화면';
  const P=mk('div');P.id='growPlay';const done=()=>B9.classList.remove('play890'),add=(k,t,fn,ti,c)=>{const b=btn(P,'',()=>{done();if(k!=='trip'&&$('grow271menu'))$('grow271menu').hidden=true;fn();},c);b.innerHTML=svg(IC[k])+`<span>${t}</span>`;b.title=ti;b.dataset.k=k;return b;};
  add('walk','주민<br>되어 보기',()=>$('bPlay').click(),'주민 크기로 작아져서 걷거나 차를 타요','big');
  add('me','지킴이로<br>돌아가기',()=>{if(PLAY.on&&!(typeof MYHOME!=='undefined'&&MYHOME.on))playEnd();},'주민 되어 보기를 마치고 지킴이로 돌아가요 (Esc)','big bk925');
  add('me','내 지킴이',()=>{if(typeof KEEPER910!=='undefined'){KEEPER910.show();return;}HERO320.show();},'칭호 · 등급 · 옷 갈아입기');
  add('go','놀러 가기',()=>{ALLEY510.show();const g=document.querySelector('#playPick510 button.go');if(g){const w=mk('div','gos');g.before(w);w.append(g);btn(w,'다른 건물 들어가기',()=>{g.click();INSIDE380.tour();},'go go2');}},'박물관 · 오락실 · 캠핑 · 낚시 · 기차');
  add('trip','힐링 여행',()=>$('grow271launch').click(),'기차 · 보트 · 관람차 · 케이블카 · 도시 둘러보기');
  const fo=add('look','따라가기',()=>$('bFollow').click(),'지킴이를 따라다니며 봐요'),sy=()=>fo.classList.toggle('on',$('bFollow').classList.contains('on'));new MutationObserver(sy).observe($('bFollow'),{attributes:true,attributeFilter:['class']});sy();B9.append(P);
  // 휴대폰 : 아래 줄의 「놀기」를 누르면 다섯 단추가 올라옴
  const nav=$('growNav'),n=btn(nav,'',()=>{const v=!B9.classList.contains('play890');growUI252.shut();B9.classList.toggle('play890',v);},'n890');n.innerHTML=svg(IC.play)+'<span>놀기</span>';nav.addEventListener('click',e=>{if(!e.target.closest('.n890'))done();});new MutationObserver(()=>n.classList.toggle('on',B9.classList.contains('play890'))).observe(B9,{attributes:true,attributeFilter:['class']});canvas.addEventListener('pointerdown',done);
  menu=mk('div');menu.id='menu890';menu.hidden=true;box=mk('div');menu.append(box);menu.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===menu)close();});menu.addEventListener('wheel',e=>e.stopPropagation());B9.append(menu);
  view=mk('div');view.id='view890';view.hidden=true;btn(view,'사진 찍기',photo);btn(view,'메뉴 보기',()=>look(false));B9.append(view);
  // 힐링 여행 안에 있던 같은 단추는 숨김 (오른쪽 줄에 있음)
  const dup=()=>{for(const b of $('grow271menu').querySelectorAll('button'))if(/건물 안 구경|뭐 하고 놀까|주인공 옷장/.test(b.textContent))b.style.display='none';};dup();new MutationObserver(dup).observe($('grow271menu'),{childList:true});}
 return{ui,key,open,close,look,busy,get on(){return on;},get viewing(){return!!view&&!view.hidden;}};
})();
