// ════════════════════════════════════════════════════════════════
// 77. 맵 바꾸기 (2.8.0) — 위쪽 「맵」 단추 : 지금 마을을 저장하고 다른 시군으로 바로 감
//   한 번에 한 맵만 열림 (화면을 새로 여니까 앞 맵의 것은 모두 비워짐) · 떠난 맵은 그 모습 그대로 기다림 · 날짜는 함께 감
// ════════════════════════════════════════════════════════════════
const MAPS=(()=>{
 const st=document.createElement('style');st.textContent=`#mapPick{position:fixed;inset:0;z-index:10040;display:none;background:#2b2417b8;overflow:auto;padding:max(14px,2.2vh) 14px}#mapPick .in{position:relative;width:min(1080px,100%);margin:auto;background:#fff6dd;border:3px solid #8b5a2b;border-radius:14px;padding:18px 24px 16px}#mapPick h2{font:27px Jua,sans-serif;font-weight:400;margin:0 44px 12px 0;color:#4a2e12}#mapPick h2 small{font:15px "Gowun Dodum",sans-serif;color:#8a7a58;margin-left:10px}#mapPick .x{position:absolute;right:16px;top:14px;width:40px;height:40px;border:0;background:none;font-size:25px;color:#6b4a22;cursor:pointer;padding:0;box-shadow:none}`;document.head.append(st);
 const box=document.createElement('div');box.id='mapPick';box.innerHTML='<div class="in" role="dialog" aria-modal="true" aria-label="맵 고르기"><h2></h2><button class="x" aria-label="닫기">✕</button><div class="pk"></div></div>';document.body.append(box);
 const H=box.querySelector('h2'),P=box.querySelector('.pk');let onClose=null;
 function close(){if(box.style.display==='none')return;box.style.display='none';const f=onClose;onClose=null;if(f)f();}
 box.querySelector('.x').onclick=close;box.addEventListener('pointerdown',e=>{if(e.target===box)close();});addEventListener('keydown',e=>{if(e.code==='Escape'&&box.style.display==='block'){e.stopImmediatePropagation();close();}},{capture:true});
 // 다른 맵으로 : 저장이 안 되면 떠나지 않음
 function go(k,extra,covered){if(!DEMO&&!SAVE_OFF&&save()!==true){toast('지금 마을을 저장하지 못했어요 · 저장 → 파일로 내보내기를 먼저 해 주세요');return false;}SAVE_OFF=true;close();if(!covered){const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;z-index:10050;background:#f3ead0';document.body.append(c);}location.href=DEMO?'./index.html?demo&enter=1'+(k==='docheong'?'':'&map='+k)+(extra||''):GROW.url(k,extra);return true;}
 function show(title,sub,opt,done){H.innerHTML=title+(sub?'<small>'+sub+'</small>':'');onClose=done||null;box.style.display='block';box.scrollTop=0;stopAll();keysOff();return GROW.picker(P,opt);}
 function open(){show('맵 고르기',DEMO?'본보기 마을에서 바꾼 것은 저장되지 않아요':'지금 마을은 저장해 두고 떠나요',{cur:PLACE,sel:PLACE,none:DEMO?'':undefined,info:DEMO?k=>k===PLACE?{t:gameMin,n:built.length,p:RES.length||POP||0}:null:undefined,on:k=>!DEMO||DEMO_MAPS.includes(k),note:k=>k===PLACE?'지금 있는 곳이에요':'',acts:(k,i)=>k===PLACE?[{t:'이 마을로 돌아가기',fn:close}]:[{t:i?GROW.place(k).n+' 이어서 꾸미기':GROW.ro(GROW.place(k).n)+' 가기',main:1,fn:()=>go(k,'&via=map&from='+PLACE)}]});}
 const b=document.createElement('button');b.id='bMap';b.title='다른 시군으로 바로 가기';b.textContent='🗺 '+(DC?'도청신도시':PN);b.onclick=open;const top=document.getElementById('top');top.insertBefore(b,document.getElementById('bWant'));
 return{open,close,go,show};
})();
