// 4.0.0 : 놀거리가 있는 시설 표시 — 「우리 집」처럼 지붕 위에 띄우고, 누르면 바로 들어감. 작은 지도에도 보임
//  새 놀이 시설(오락실 등)은 GAMEPIN.add('종류',{n:'이름',c:'색',p:'그림'}) 한 줄이면 저절로 붙음
const GAMEPIN=(()=>{
 const T=THREE,{hypot,abs,min,max}=Math,v=new T.Vector3(),MAX=7,FAR=150,END=620,DEF={};let list=null,lt=0,ln=-1;const pool=[];
 const box=document.createElement('div');box.id='gamePins';box.hidden=true;document.body.append(box);
 {const s=document.createElement('style');s.textContent='#gamePins{position:fixed;inset:0;z-index:4;pointer-events:none}#gamePins[hidden]{display:none}#gamePins button{position:absolute;left:0;top:0;pointer-events:auto;display:flex;flex-direction:column;align-items:center;border:0;background:none;padding:0;cursor:pointer;font:17px Jua,JuaFull,sans-serif;color:#fff;will-change:transform}#gamePins button[hidden]{display:none}#gamePins span{background:var(--c);padding:5px 11px 5px 8px;border-radius:9px;white-space:nowrap;box-shadow:0 3px 10px rgba(30,40,30,.32);display:flex;align-items:center;gap:6px}#gamePins button:after{content:"";border:8px solid transparent;border-top:9px solid var(--c);border-bottom:0}#gamePins button.far span{font-size:0;padding:6px;gap:0}#gamePins button.shut{opacity:.62}body.voy316 #gamePins,body.fish330 #gamePins,body.dex330 #gamePins,body.closet320 #gamePins,body.grow271-hide #gamePins,body.grow270-travel #gamePins{display:none!important}';document.head.append(s);}
 // p : 24x24 그림 길
 function add(kind,d){DEF[kind]=d;list=null;}
 const SCH={c:'#3f78a8',p:'M12 2.5 1.5 8 12 13.5 20 9.3V15h2V8zM5.5 11.8V16c0 1.9 2.9 3.6 6.5 3.6s6.5-1.7 6.5-3.6v-4.2L12 15.2z'};
 add('school',SCH);
 add('playg',{n:'놀이터',c:'#4c9063',lo:1,p:'M6.2 3h11.6L23 21h-2.5L17.2 9.5 16.3 6H15v8h1.8v2.2H7.2V14H9V6H7.7L3.5 21H1L5.4 5.5zM10.8 6v8h2.4V6z'});
 add('field',{n:'운동장',c:'#b9772c',p:'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5.2 4 2.9-1.5 4.7h-5L8 10.1zM11 3.6v2L8 7.8 6 7.2A8.5 8.5 0 0 1 11 3.6zm2 0a8.5 8.5 0 0 1 5 3.6l-2 .6-3-2.2zM3.6 12.8l1.7-1.2 1.2 3.6-1.2 1.8a8.5 8.5 0 0 1-1.7-4.2zm16.8 0a8.5 8.5 0 0 1-1.7 4.2l-1.2-1.8 1.2-3.6zM9.500 16.6h5l.7 2-1.2 1.7a8.5 8.5 0 0 1-4 0l-1.2-1.7z'});
 const top=o=>o.top319||(o.top319=new T.Box3().setFromObject(o.m).max.y-o.g.position.y);
 const name=o=>{const d=DEF[INSIDE380.KIND[o.k]];return d.n||(B[o.k]&&B[o.k].n)||'놀이';};
 function all(now){if(!list||built.length!==ln||now-lt>3000){lt=now;ln=built.length;list=built.filter(o=>DEF[INSIDE380.KIND[o.k]]&&INSIDE380.can(o));}return list;}
 function mk(){const b=document.createElement('button');b.type='button';b.hidden=true;b.innerHTML='<span><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#fff" fill-rule="evenodd"/></svg><i style="font-style:normal"></i></span>';b.onclick=()=>{if(b._o&&built.includes(b._o))INSIDE380.go(b._o);};box.append(b);return b;}
 const hide=()=>{if(!box.hidden)box.hidden=true;};
 function tick(now){
  if(MYHOME.on||grow270.active()||VOYAGE.on||document.getElementById('bootScreen')){hide();return;}
  const L=all(now),C=camera.position,W=innerWidth,Hh=innerHeight,S=[];
  for(const o of L){const p=o.g.position,d=hypot(p.x-C.x,p.y-C.y,p.z-C.z);if(d>END)continue;v.set(p.x,p.y+top(o)+.5,p.z).project(camera);if(v.z<1&&abs(v.x)<.97&&v.y<.82&&v.y>-.9&&(1-v.y)/2*Hh>(W<700?215:104))S.push([d,o,(v.x+1)/2*W,(1-v.y)/2*Hh]);}
  // 가까운 것부터, 서로 겹치지 않게
  const H1=q=>DEF[INSIDE380.KIND[q[1].k]].hi,rk=q=>H1(q)?q[0]-9999:q[0]+(q[0]>FAR&&DEF[INSIDE380.KIND[q[1].k]].lo?END:0);S.sort((a,b)=>rk(a)-rk(b));const K=[],h=document.getElementById('homePin');if(h&&!h.hidden)K.push([0,null,parseFloat(h.style.left),parseFloat(h.style.top),70]);let n=0;
  for(const q of S){if(n>=MAX)break;const hi=H1(q),far=!hi&&q[0]>FAR,w=far?17:hi?62:52;if(hi)for(let i=0;i<3&&K.some(k=>abs(k[2]-q[2])<w+k[4]+4&&abs(k[3]-q[3])<42);i++)q[3]-=43;if(K.some(k=>abs(k[2]-q[2])<w+k[4]+4&&abs(k[3]-q[3])<42))continue;q[4]=w;K.push(q);const b=pool[n]||(pool[n]=mk()),o=q[1];n++;
   if(b._o!==o){b._o=o;const d=DEF[INSIDE380.KIND[o.k]];b.style.setProperty('--c',d.c);b.querySelector('path').setAttribute('d',d.p);const t=name(o);b.querySelector('i').textContent=t;b.setAttribute('aria-label',t+' 들어가기');}
   b.classList.toggle('far',far);b.classList.toggle('shut',!INSIDE380.open(o));b.style.transform=`translate(${q[2].toFixed(1)}px,${q[3].toFixed(1)}px) translate(-50%,-100%)`;if(b.hidden)b.hidden=false;}
  for(let i=n;i<pool.length;i++)if(!pool[i].hidden)pool[i].hidden=true;if(box.hidden)box.hidden=false;}
 (function f(now){requestAnimationFrame(f);try{tick(now||0);}catch(e){hide();}})(0);
 const P2={};{const f=skMiniDraw;skMiniDraw=function(){f.apply(this,arguments);if(!list)return;const s=308/(SK_R*2),g=skMX;const D=[];for(const o of list.slice().sort((a,b)=>(DEF[INSIDE380.KIND[a.k]].lo||0)-(DEF[INSIDE380.KIND[b.k]].lo||0))){const x=(o.g.position.x-controls.target.x)*s+154,y=(o.g.position.z-controls.target.z)*s+154;if(hypot(x-154,y-154)>140||D.some(d=>hypot(d[0]-x,d[1]-y)<27))continue;D.push([x,y]);const d=DEF[INSIDE380.KIND[o.k]];g.save();g.translate(x,y);g.fillStyle=d.c;g.strokeStyle='#fff';g.lineWidth=2.4;g.beginPath();g.arc(0,0,12,0,7);g.fill();g.stroke();g.scale(.66,.66);g.translate(-12,-12);g.fillStyle='#fff';g.fill(P2[d.p]||(P2[d.p]=new Path2D(d.p)),'evenodd');g.restore();}};}
 return{add,list:()=>all(performance.now()),get n(){return pool.filter(b=>!b.hidden).length;}};
})();
