// Loaded once after the native HUD. Components continue to own their data and events.
(()=>{
'use strict';
const $=id=>document.getElementById(id), body=document.body, top=$('top'), nav=$('growNav'),
 strip=$('strip'),bar=$('bar'),info=$('info'), modeBox=$('mode'), extras=$('growExtras');
if(!top||!nav||!info||!strip||!bar||$('gmHead'))return;
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('grow.css?v='+(typeof GAME_V==='string'?GAME_V:'m1'),document.currentScript.src);
css.onload=init;document.head.append(css);
function init(){
 TOUCH.set();
 const button=(title,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;return b};
 const header=document.createElement('div');header.id='gmHead';
 const menu=button('메뉴',()=>expand(!body.classList.contains('gm-open')));
 const stats=button('',()=>expand(true)),clockBtn=button('',()=>expand(true));
 const pause=button('',()=>{const value=Number($('speed').querySelector('.on')?.dataset.s);if(value>0)pause.last=value;
 $('speed').querySelector('[data-s="'+(value>0?'0':pause.last||1)+'"]')?.click();refresh()});
 stats.id='gmStats';clockBtn.id='gmTime';pause.id='gmPause';menu.id='gmMenu';menu.setAttribute('aria-controls','top');
 const heal=button('힐링',()=>{expand(false);$('grow271launch')?.click()});heal.id='gmHeal';
 header.append(stats,clockBtn,pause,heal,menu);top.prepend(header);
 function refresh(){
 const value=$('speed').querySelector('.on')?.dataset.s||'1';
 const time=$('clock').innerText||$('clock').textContent;
 const clock=time.match(/(?:오전|오후)?\s*\d{1,2}:\d\d/)?.[0]||time.slice(-8);
 const set=(e,v)=>{if(e.textContent!==v)e.textContent=v};
 set(stats,'인구 '+$('sPop').textContent+'  ·  '+$('sHap').textContent);
 set(clockBtn,clock.trim());set(pause,value==='0'?'▶':'Ⅱ');
 pause.setAttribute('aria-label',value==='0'?'다시 시작':'일시 정지');
 stats.setAttribute('aria-label','인구 '+$('sPop').textContent+'명, 만족도 '+$('sHap').textContent+' 상세 보기');
 }
 const changes=new MutationObserver(refresh);
 for(const id of ['sPop','sHap','clock','speed'])changes.observe($(id),{subtree:true,childList:true,characterData:true,attributes:id==='speed',...(id==='speed'?{attributeFilter:['class']}: {})});
 refresh();
 const hideExtra=()=>{extras.hidden=true;extras.style.display='none'};
 function closeCatalog(){if(openCat)openStrip(openCat)}
 function expand(open){
 if(open){closeCatalog();closeInfo();hideExtra();$('grow271menu').hidden=true;}
 body.classList.toggle('gm-open',open);menu.textContent=open?'닫기':'메뉴';menu.setAttribute('aria-expanded',String(open));
 if(open)top.scrollTop=0;
 }
 const shortcuts=document.createElement('div');shortcuts.id='gmShortcuts';top.append(shortcuts);
 for(const [id,label] of [['bMus','라디오'],['bSave','저장'],['bUndo','되돌림'],['bDig','허물기'],['pfOpen','성능 테스트'],['news','지난 소식']]){
 const target=$(id);if(!target)continue;
 const b=button(label,()=>{expand(false);target.click()});shortcuts.append(b);
 const sync=()=>{b.disabled=!!target.disabled};sync();new MutationObserver(sync).observe(target,{attributes:true,attributeFilter:['disabled']});
 }
 const map=button('미니맵',()=>{expand(false);body.classList.toggle('gm-map');map.setAttribute('aria-pressed',body.classList.contains('gm-map'))});
 shortcuts.append(map);
 const credit=document.createElement('details');credit.id='gmCredits';credit.innerHTML='<summary>조작법과 출처</summary>';
 const help=document.createElement('div');help.textContent='한 손가락으로 지도를 밀고, 두 손가락을 벌려 확대해요. 회전 버튼으로 돌리기 모드를 켜요. 건물은 터치한 뒤 놓기, 도로는 시작점부터 끌어 완성해요.';
 credit.append(help,$('foot').querySelector('.fr').cloneNode(true));credit.querySelector('#ver')?.removeAttribute('id');top.append(credit);
 top.addEventListener('click',e=>{if(e.target.closest('#gmHead,#speed,#gmShortcuts,#gmCredits'))return;if(e.target.closest('button'))expand(false)});
 const rotate=button('회전',()=>{const r=controls.touches.ONE===THREE.TOUCH.PAN;
 controls.touches.ONE=r?THREE.TOUCH.ROTATE:THREE.TOUCH.PAN;rotate.textContent=r?'이동':'회전';rotate.setAttribute('aria-pressed',String(r));
 toast(r?'한 손가락으로 시점 회전':'한 손가락으로 지도 이동')});
 rotate.id='gmRotate';controls.touches.ONE=THREE.TOUCH.PAN;body.append(rotate);
 const fold=button('확대',()=>{const big=info.classList.toggle('gm-big');fold.textContent=big?'축소':'확대';fold.setAttribute('aria-expanded',String(big))});
 fold.id='gmFold';$('iX').before(fold);
 const infoSync=()=>{const open=info.style.display==='block';body.classList.toggle('gm-info',open);
 if(open){expand(false);closeCatalog();hideExtra()}else{info.classList.remove('gm-big');fold.textContent='확대';fold.setAttribute('aria-expanded','false')}};
 new MutationObserver(infoSync).observe(info,{attributes:true,attributeFilter:['style']});infoSync();
 const handle=info.querySelector('h3');let start;
 handle.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;start=e.clientY;handle.setPointerCapture(e.pointerId)});
 handle.addEventListener('pointerup',e=>{if(start==null)return;const d=e.clientY-start;start=null;
 if(d>48&&!info.classList.contains('gm-big'))$('iX').click();else if(Math.abs(d)>32&&((d<0)!==info.classList.contains('gm-big')))fold.click()});
 handle.addEventListener('pointercancel',()=>start=null);
 // The original picker writes a desktop-only top offset inline with !important.
 const align=()=>{if(strip.style.top)strip.style.removeProperty('top')};
 new MutationObserver(align).observe(strip,{attributes:true,attributeFilter:['style']});align();
 nav.addEventListener('click',()=>{expand(false);hideExtra();$('grow271menu').hidden=true;if(mode)stopAll()},true);
 strip.addEventListener('click',e=>{if(e.target.closest('.cd:not(.lock)')&&mode)closeCatalog()});
 bar.addEventListener('click',()=>{strip.scrollTop=0});
 const modeSync=()=>body.classList.toggle('gm-mode',modeBox.style.display==='flex');
 new MutationObserver(modeSync).observe(modeBox,{attributes:true,attributeFilter:['style']});modeSync();
 const dismiss=e=>{if(e.target!==$('c'))return;expand(false);if(openCat&&!mode)closeCatalog()};
 window.addEventListener('pointerdown',dismiss,true);
 const reset=()=>{if(typeof jend==='function')jend();if(typeof down!=='undefined')down=null};
 window.addEventListener('blur',reset);window.addEventListener('orientationchange',reset);
 $('joy').addEventListener('lostpointercapture',reset);
 const pinchCancel=e=>{if(e.target===$('c')&&e.pointerType==='touch'&&mode){stopAll();reset()}};
 // Reset an active gesture when its cancellation reaches this handler.
 window.addEventListener('pointercancel',pinchCancel,true);
 const perf=button('',()=>{light=!light;try{localStorage.setItem('grow_mobile_light',light?'1':'0')}catch{}limit()});
 let light=true;try{light=localStorage.getItem('grow_mobile_light')!=='0'}catch{}
 const nativeRatio=renderer.setPixelRatio.bind(renderer);
 let requested=renderer.getPixelRatio();
 renderer.setPixelRatio=v=>{requested=v;return nativeRatio(light?Math.min(v,1,Math.sqrt(650000/(innerWidth*innerHeight))):v)};
 function limit(){perf.textContent=light?'화면 절전 켬':'화면 절전 끔';perf.setAttribute('aria-pressed',String(light));renderer.setPixelRatio(requested)}
 shortcuts.append(perf);limit();
 let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(()=>{align();limit()},160)});
 body.classList.add('gm');expand(false);
}
})();
