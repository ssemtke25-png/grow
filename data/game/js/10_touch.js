// 3.6.0 : 탭·손가락 — 벌려서 확대, 손가락용 안내 글, 배·기차·집 안에서도 조이스틱
//   · 다른 파일보다 먼저 손가락을 받음 : 첫 손가락은 움직이거나 뗄 때까지 갖고 있다가 넘김 → 그 전에 둘째 손가락이 오면 확대·밀기로 보고 짓기·길 놓기에는 안 넘김
//   · 확대는 휠 신호에 pinch(거리 배수)를 붙여 보냄. 장면마다 있던 휠 처리를 그대로 씀. 마우스는 하나도 안 바뀜
const TOUCH=(()=>{
 let on=false;const say=[];
 const set=()=>{if(on)return;on=true;document.body.classList.add('touch');for(const f of say)f();};
 // 손가락 안내 글 : TOUCH.t(마우스용, 손가락용)
 const t=(pc,m)=>on?m:pc;
 const P=new Map();let H=null,G=null;const hyp=Math.hypot;
 const clone=(ty,e)=>{const n=new PointerEvent(ty,{pointerId:e.pointerId,pointerType:'touch',isPrimary:e.isPrimary,clientX:e.clientX,clientY:e.clientY,screenX:e.screenX,screenY:e.screenY,button:ty==='pointermove'?-1:0,buttons:ty==='pointerup'?0:1,pressure:e.pressure,bubbles:true,cancelable:true});n._r=1;canvas.dispatchEvent(n);};
 const flush=()=>{if(!H)return;const h=H;H=null;clone('pointerdown',h.e);};
 const mid=()=>{const[a,b]=[...P.values()];return{d:Math.max(20,hyp(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2,y:(a.y+b.y)/2};};
 const stop=e=>e.stopImmediatePropagation();
 addEventListener('pointerdown',e=>{if(e._r||e.pointerType!=='touch')return;set();if(e.target!==canvas||TOUCH.raw&&TOUCH.raw(e))return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(P.size===1){stop(e);H={e};return;}
  stop(e);if(P.size===2&&(H||G||!busy())){H=null;G=mid();G.m=1;}},{capture:true});
 // 길 긋기·구역 칠하기를 이미 시작했으면 둘째 손가락은 못 본 척
 const busy=()=>typeof mode!=='undefined'&&!!mode||typeof MYHOME!=='undefined'&&MYHOME.on;
 addEventListener('pointermove',e=>{if(e._r||e.pointerType!=='touch')return;const p=P.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
  if(G){stop(e);if(P.size<2)return;const n=mid(),r=G.d/n.d;G.m*=r;G.d=n.d;if(Math.abs(Math.log(G.m))>.012){const w=new WheelEvent('wheel',{deltaY:Math.log(G.m)*100,clientX:n.x,clientY:n.y,bubbles:true,cancelable:true});w.pinch=G.m;G.m=1;canvas.dispatchEvent(w);}return;}
  if(P.size>1&&[...P.keys()][0]!==e.pointerId){stop(e);return;}
  if(H){stop(e);if(hyp(e.clientX-H.e.clientX,e.clientY-H.e.clientY)>7){flush();clone('pointermove',e);}}},{capture:true});
 const end=e=>{if(e._r||e.pointerType!=='touch'||!P.has(e.pointerId))return;const first=[...P.keys()][0]===e.pointerId;P.delete(e.pointerId);if(G){stop(e);if(!P.size)G=null;return;}if(!first){stop(e);return;}
  if(H){stop(e);flush();clone('pointerup',e);}};
 addEventListener('pointerup',end,{capture:true});addEventListener('pointercancel',end,{capture:true});
 // 조이스틱 값 (가운데 떨림은 0)
 const joy=()=>{if(typeof jx==='undefined')return[0,0];const l=hyp(jx,jy);return l<.24?[0,0]:[jx,jy];};
 // 조이스틱이 보일 곳 : 도시·주민 되어 보기는 원래대로 · 배와 기차 안, 우리 집(꾸미기 말고), 보트 운전
 let was='';function tick(){if(!on)return;const md=typeof mode!=='undefined'&&!!mode,cat=typeof openCat!=='undefined'&&!!openCat;if(md!==tick.m||cat!==tick.c){tick.m=md;tick.c=cat;document.body.classList.toggle('tmode',md);document.body.classList.toggle('tcat',cat);}const V=typeof VOYAGE!=='undefined'&&VOYAGE.walk,M=typeof MYHOME!=='undefined'&&MYHOME.walk&&!document.body.classList.contains('arcplay'),B=typeof grow270!=='undefined'&&grow270.steers&&grow270.steers(),k=V?'v':M?'m':B?'b':'';if(k==='m'&&(tick.n=(tick.n||0)+1)%6===0){const b=tick.b||(tick.b=document.querySelector('.mh-bot'));let v=96;if(b){const r=b.getBoundingClientRect(),q=b.firstElementChild&&[...b.children].reduce((m,e)=>{const t=e.getBoundingClientRect();return t.width?Math.min(m,t.left):m;},1e9);if(r.height>10&&q<158)v=Math.max(96,Math.round(innerHeight-r.top+14));}if(v!==tick.v){tick.v=v;document.documentElement.style.setProperty('--jb',v+'px');}}if(k!==was){was=k;const c=document.body.classList;c.toggle('tjoy',!!k);c.toggle('tjoy-b',k==='b');}
  if(k==='b'){const b=document.getElementById('grow270travel'),J=document.getElementById('joy'),h=b&&!b.hidden?Math.round(innerHeight-b.getBoundingClientRect().top+14):40;if(J.style.bottom!==h+'px')J.style.bottom=h+'px';}else if(document.getElementById('joy').style.bottom)document.getElementById('joy').style.bottom='';}
 // 탭 화면 : 위쪽 단추가 넘치면 덜 급한 것부터 접음 · 단추는 손가락에 맞게 크게
 const css=document.createElement('style');css.textContent=`canvas{touch-action:none}body.touch{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}body.touch input,body.touch textarea{-webkit-user-select:text;user-select:text}
body.touch #joy{display:block}body.touch #foot .fl{display:none}
body.touch #top button{min-height:40px!important}body.touch #top #speed button{width:38px!important;height:38px!important;min-height:38px!important}
body.touch.fit1 #speed button[data-s="0.5"],body.touch.fit1 #speed button[data-s="2"]{display:none!important}
body.touch.fit2 #top .stat:has(#sJob),body.touch.fit2 #top .stat:has(#sWalk){display:none!important}
body.touch.fit3 #clock,body.touch.fit3 #top>:not(#speed):not(button):has(#clock){font-size:12px!important}
body.touch.fit3 #sLv{display:none!important}body.touch.fit4 #top .stat:has(#sHap),body.touch.fit4 #heart{display:none!important}
body.touch.tcat:not(.tjoy) #joy{display:none}body.touch.tmode #toast{top:128px!important}body.touch #news{left:158px!important;bottom:104px!important}body.touch #top{overflow-x:auto;overflow-y:hidden;scrollbar-width:none}body.touch.fit5 #top .stat:has(#sPop),body.touch.fit5 #speed button[data-s="4"]{display:none!important}
body.touch.tjoy>#joy#joy#joy#joy#joy#joy#joy#joy#joy#joy{visibility:visible!important;display:block!important;z-index:10034;left:26px;bottom:var(--jb,96px);background:rgba(255,250,240,.34);border-color:rgba(255,250,240,.8)}body.touch.tjoy>#joy #knob{background:rgba(255,250,240,.85)}
body.touch.tjoy-b>#joy#joy#joy#joy#joy#joy#joy#joy#joy#joy{bottom:150px}`;document.head.append(css);
 function fit(){const b=document.body,T=document.getElementById('top');if(!T)return;const L=['fit1','fit2','fit3','fit4','fit5'];b.classList.remove(...L);if(!on)return;for(const c of L){if(T.scrollWidth<=T.clientWidth+1)break;b.classList.add(c);}}
 say.push(()=>{fit();setTimeout(fit,2500);setInterval(fit,6000);});addEventListener('resize',()=>setTimeout(fit,60));
 if(matchMedia('(pointer:coarse)').matches)set();
 return{raw:null,t,joy,tick,fit,set,onSet(f){say.push(f);if(on)f();},get on(){return on;}};
})();
